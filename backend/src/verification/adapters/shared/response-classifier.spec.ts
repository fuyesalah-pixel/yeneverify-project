import { ERROR_CODES } from '../../../common/constants/error-codes';
import { classifyBankResponse } from './response-classifier';

describe('classifyBankResponse', () => {
  it('marks a CBE legacy fake (500 + Receipt Data is not correct) as definitive FAKE', () => {
    const result = classifyBankResponse(
      'CBE',
      500,
      '{"status":"failed","message":"Receipt Data is not correct. Or DEBIT sAMOUNT has Empty values."}',
    );

    expect(result).toMatchObject({
      status: 'FAKE',
      retryable: false,
      errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
    });
  });

  it('marks a CBE new-system fake (500 + Invalid V2 token) as definitive FAKE', () => {
    const result = classifyBankResponse(
      'CBE',
      500,
      '{"title":"Internal Server Error","detail":"Security Alert: Invalid V2 token!"}',
    );

    expect(result).toMatchObject({
      status: 'FAKE',
      retryable: false,
      errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
    });
  });

  it('marks a Telebirr fake (404 + Receipt not found) as definitive FAKE', () => {
    const result = classifyBankResponse('TELEBIRR', 404, 'Receipt not found');

    expect(result).toMatchObject({
      status: 'FAKE',
      retryable: false,
      errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
    });
  });

  it('treats Telebirr 502 as a retryable ERROR', () => {
    const result = classifyBankResponse('TELEBIRR', 502, 'Telebirr temporarily unavailable');

    expect(result).toMatchObject({
      status: 'ERROR',
      retryable: true,
      errorCode: ERROR_CODES.BANK_ADAPTER_UNAVAILABLE,
    });
  });

  it('treats Telebirr 503 as a retryable ERROR', () => {
    const result = classifyBankResponse('TELEBIRR', 503, 'Service Unavailable');

    expect(result.status).toBe('ERROR');
    expect(result.retryable).toBe(true);
  });

  it('treats a timeout (no HTTP response) as a retryable ERROR', () => {
    const result = classifyBankResponse('TELEBIRR', null, '');

    expect(result.status).toBe('ERROR');
    expect(result.retryable).toBe(true);
  });

  it('treats an ambiguous CBE 500 as a retryable ERROR', () => {
    const result = classifyBankResponse('CBE', 500, 'Gateway Timeout');

    expect(result.status).toBe('ERROR');
    expect(result.retryable).toBe(true);
  });

  it('never brands a blank 404 as FAKE', () => {
    const result = classifyBankResponse('TELEBIRR', 404, '');

    expect(result.status).toBe('ERROR');
    expect(result.retryable).toBe(true);
  });

  it('lets the fallback classify a definitive 404 for another bank', () => {
    const result = classifyBankResponse('AWASH', 404, 'Receipt not found');

    expect(result).toMatchObject({
      status: 'FAKE',
      retryable: false,
      errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
    });
  });
});
