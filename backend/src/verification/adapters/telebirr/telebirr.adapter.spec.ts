// ============================================================
// Yene Verify — Telebirr Adapter Unit Tests
//
// HttpService is fully mocked — no real network in any test. The
// adapter fetches the server-rendered receipt page over HTTPS
// (optional in-region proxy via TELEBIRR_PROXY_URL).
// ============================================================

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { of, throwError } from 'rxjs';
import type { AxiosResponse } from 'axios';
import { TelebirrAdapter, parseProxyUrl } from './telebirr.adapter';
import type {
  VerifyInput,
  VerifyResult,
  VerifyResultFailure,
  VerifyResultSuccess,
} from '../adapter.interface';
import type { AppConfigService } from '../../../config/config.service';
import { AdapterRegistry } from '../adapter.registry';

function successHtml(): string {
  return readFileSync(resolve(__dirname, '__fixtures__/receipt-success.html'), 'utf8');
}
function notFoundHtml(): string {
  return readFileSync(resolve(__dirname, '__fixtures__/receipt-not-found.html'), 'utf8');
}
function realLayoutHtml(): string {
  return readFileSync(resolve(__dirname, '__fixtures__/receipt-real-layout.html'), 'utf8');
}

const input: VerifyInput = {
  reference: 'DEV230123HH',
  referenceNormalized: 'DEV230123HH',
  rawOcrText: 'telebirr payment DEV230123HH to Selam Coffee',
  merchantId: 'merchant-1',
  requestId: 'req-tb-1',
};

const baseConfig = {
  telebirr: { headlessEnabled: true, browserPoolSize: 2, maxConcurrent: 2, proxyUrl: '' },
  bankAdapters: { timeoutMs: 250, retries: 0, userAgent: 'yene-verify-test/1.0', mock: false },
};

type HttpStub = { get: jest.Mock };

const httpOk = (data: string, status = 200): HttpStub => ({
  get: jest.fn().mockReturnValue(of({ data, status, headers: {}, config: {} } as AxiosResponse)),
});

const httpFails = (code: string, message = 'network down'): HttpStub => ({
  get: jest.fn().mockReturnValue(throwError(() => Object.assign(new Error(message), { code }))),
});

const makeAdapter = (http: HttpStub, overrides: Partial<typeof baseConfig> = {}): TelebirrAdapter =>
  new TelebirrAdapter(
    http as unknown as never,
    {
      telebirr: { ...baseConfig.telebirr, ...(overrides.telebirr ?? {}) },
      bankAdapters: { ...baseConfig.bankAdapters, ...(overrides.bankAdapters ?? {}) },
    } as AppConfigService,
  );

const failureOf = (result: VerifyResult): VerifyResultFailure => {
  if (result.status === 'VERIFIED') throw new Error('expected a failure result');
  return result;
};

const successOf = (result: VerifyResult): VerifyResultSuccess => {
  if (result.status !== 'VERIFIED') throw new Error('expected a success result');
  return result;
};

/** The OCR of an actual Telebirr app receipt screenshot (no brand word,
 *  merchant name right after the label, reference far below it). */
const SCREENSHOT_OCR = [
  '8:0214',
  'Download',
  'Transaction Time:',
  '-101.00',
  'Transaction Type:',
  'Transaction To:',
  'Successful',
  'Transaction Number:',
  'ZemenGEBEYA',
  'Where Ethiopia Shops Digitally',
  'Finished',
  '(ETB)',
  '.l . 25%',
  '2026/11/19 08:02:50',
  'Share',
  'Transfer Money',
  '30',
  'DKJ3DDZRH3',
  'ZemenGESEYA',
  'Andualem',
  'Br QR Code',
].join('\n');

describe('TelebirrAdapter detect/extract (unit)', () => {
  const adapter = makeAdapter(httpOk(''));

  it('detect() true for the brand in any spelling', () => {
    expect(adapter.detect('telebirr payment received')).toBe(true);
    expect(adapter.detect('Ethio Telecom transaction notice')).toBe(true);
    expect(adapter.detect('receipt from ethiotelecom')).toBe(true);
    expect(adapter.detect('ቴሌብር ክፍያ')).toBe(true);
  });

  it('detect() true for a receipt screenshot that never prints the brand', () => {
    expect(adapter.detect(SCREENSHOT_OCR)).toBe(true);
  });

  it('detect() false for CBE and for unrelated text', () => {
    expect(adapter.detect('CBE transfer FT26195DBK5W81465291')).toBe(false);
    expect(adapter.detect('Transaction Number: FT26195DBK5W')).toBe(false);
  });

  it('reports higher confidence for the brand than for the field signature', () => {
    expect(adapter.detectConfidence('Telebirr payment')).toBeGreaterThan(
      adapter.detectConfidence(SCREENSHOT_OCR),
    );
  });

  it('extractReference() finds DEV- and TBR-prefixed references', () => {
    expect(adapter.extractReference('telebirr ref DEV230123HH')).toBe('DEV230123HH');
    expect(adapter.extractReference('telebirr ref TBR99001122')).toBe('TBR99001122');
    expect(adapter.extractReference('telebirr ref DEV6HKJX7KM2')).toBe('DEV6HKJX7KM2');
  });

  it('extractReference() accepts the relaxed alnum shape', () => {
    expect(adapter.extractReference('telebirr ref DFD1U83ETH')).toBe('DFD1U83ETH');
  });

  it('extractReference() prefers the transaction number over a merchant name', () => {
    expect(adapter.extractReference(SCREENSHOT_OCR)).toBe('DKJ3DDZRH3');
  });

  it('extractReference() ignores letters-only and digits-only runs', () => {
    expect(adapter.extractReference('telebirr payment')).toBeNull();
    expect(adapter.extractReference('ZemenGEBEYA 2026/11/19 08:02:50')).toBeNull();
  });

  it('extracts a labeled reference', () => {
    expect(adapter.extractReference('Transaction Number: DFD1U83ETH')).toBe('DFD1U83ETH');
  });

  it('falls through to the shape scan when the labeled token is a name', () => {
    expect(adapter.extractReference('Transaction Number: ZemenGEBEYA DKJ3DDZRH3')).toBe(
      'DKJ3DDZRH3',
    );
  });
});

describe('TelebirrAdapter doVerify (unit)', () => {
  it('ERROR retryable=true when the adapter is disabled', async () => {
    const http = httpOk('');
    const adapter = makeAdapter(http, {
      telebirr: { ...baseConfig.telebirr, headlessEnabled: false },
    });

    const failure = failureOf(await adapter.verify(input));

    expect(failure.status).toBe('ERROR');
    expect(failure.errorCode).toBe('BANK_ADAPTER_UNAVAILABLE');
    expect(failure.retryable).toBe(true);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('VERIFIED on the success fixture with bigint amount', async () => {
    const http = httpOk(successHtml());

    const success = successOf(await makeAdapter(http).verify(input));

    expect(success.bankReference).toBe('DEV230123HH');
    expect(success.amountMinor).toBe(230000n); // bigint
    expect(success.currency).toBe('ETB');
    expect(success.senderName).toBe('Abebe Kebede');
    expect(success.receiverName).toBe('Selam Coffee');
    expect(success.paidAt.toISOString()).toBe('2026-07-14T11:08:00.000Z');
    expect(success.metadata.source).toBe('telebirr-html');
    expect(http.get).toHaveBeenCalledWith(
      'https://transactioninfo.ethiotelecom.et/receipt/DEV230123HH',
      expect.objectContaining({ timeout: 250, responseType: 'text' }),
    );
  });

  it('VERIFIED on the real bilingual layout', async () => {
    const http = httpOk(realLayoutHtml());

    const success = successOf(await makeAdapter(http).verify(input));

    expect(success.bankReference).toBe('DFD1U83ETH');
    expect(success.amountMinor).toBe(10000n); // Settled Amount, not the fee total
    expect(success.receiverName).toBe('Selam Coffee');
  });

  it('ERROR (retryable) on the invalid-receipt page — a 200 page is ambiguous', async () => {
    const http = httpOk(notFoundHtml());

    const failure = failureOf(
      await makeAdapter(http, {
        bankAdapters: { ...baseConfig.bankAdapters, retries: 2 },
      }).verify(input),
    );

    expect(failure.status).toBe('ERROR');
    expect(failure.errorCode).toBe('BANK_ADAPTER_ERROR');
    expect(failure.retryable).toBe(true);
    expect(failure.metadata?.attempts).toBe(3);
    expect(http.get).toHaveBeenCalledTimes(3);
  });

  it('FAKE on an HTTP 404 with a definitive Receipt not found body', async () => {
    const failure = failureOf(
      await makeAdapter(httpOk('Receipt not found', 404)).verify(input),
    );

    expect(failure.status).toBe('FAKE');
    expect(failure.errorCode).toBe('BANK_REFERENCE_NOT_FOUND');
    expect(failure.retryable).toBe(false);
  });

  it('ERROR retried on a timeout', async () => {
    const failure = failureOf(await makeAdapter(httpFails('ECONNABORTED')).verify(input));

    expect(failure.status).toBe('ERROR');
    expect(failure.errorCode).toBe('BANK_ADAPTER_TIMEOUT');
    expect(failure.retryable).toBe(true);
  });

  it('ERROR retried when the host is unreachable', async () => {
    const failure = failureOf(await makeAdapter(httpFails('ECONNREFUSED')).verify(input));

    expect(failure.status).toBe('ERROR');
    expect(failure.errorCode).toBe('BANK_ADAPTER_UNAVAILABLE');
    expect(failure.retryable).toBe(true);
  });

  it('routes through TELEBIRR_PROXY_URL as a reverse-proxy base URL', async () => {
    const http = httpOk(successHtml());
    const adapter = makeAdapter(http, {
      telebirr: {
        ...baseConfig.telebirr,
        proxyUrl: 'https://tb-proxy.togttrading.com',
      },
    });

    await adapter.verify(input);

    // The adapter should call the proxy URL, not Telebirr directly
    expect(http.get).toHaveBeenCalledWith(
      'https://tb-proxy.togttrading.com/receipt/DEV230123HH',
      expect.objectContaining({
        responseType: 'text',
        timeout: 250,
      }),
    );
  });
});

describe('parseProxyUrl (unit)', () => {
  it('returns undefined for empty or invalid values', () => {
    expect(parseProxyUrl('')).toBeUndefined();
    expect(parseProxyUrl(undefined)).toBeUndefined();
    expect(parseProxyUrl('not a url')).toBeUndefined();
    expect(parseProxyUrl('socks5://proxy.et:1080')).toBeUndefined();
  });

  it('fills the default port per protocol', () => {
    expect(parseProxyUrl('http://proxy.et')).toEqual({
      protocol: 'http',
      host: 'proxy.et',
      port: 80,
    });
    expect(parseProxyUrl('https://proxy.et')).toEqual({
      protocol: 'https',
      host: 'proxy.et',
      port: 443,
    });
  });
});

describe('TelebirrAdapter health (unit)', () => {
  it('is healthy when the receipt host answers', async () => {
    const http = httpOk('<html></html>', 200);
    expect(await makeAdapter(http).health()).toBe(true);
  });

  it('is unhealthy when the fetch throws', async () => {
    expect(await makeAdapter(httpFails('ETIMEDOUT')).health()).toBe(false);
  });

  it('is healthy without a network call when disabled', async () => {
    const http = httpOk('');
    const adapter = makeAdapter(http, {
      telebirr: { ...baseConfig.telebirr, headlessEnabled: false },
    });

    expect(await adapter.health()).toBe(true);
    expect(http.get).not.toHaveBeenCalled();
  });
});

describe('TelebirrAdapter registry integration (unit)', () => {
  it('detectBest() routes a Telebirr screenshot to TelebirrAdapter', () => {
    const registry = new AdapterRegistry(makeAdapter(httpOk('')));

    const best = registry.detectBest(SCREENSHOT_OCR);
    expect(best).not.toBeNull();
    expect(best!.adapter).toBeInstanceOf(TelebirrAdapter);
  });
});
