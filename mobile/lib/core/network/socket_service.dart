import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;

import '../env/app_env.dart';
import 'token_store.dart';

enum SocketTopic { credits, transactions }

class SocketMessage {
  const SocketMessage({required this.topic, required this.data});
  final SocketTopic topic;
  final Map<String, dynamic> data;
}

/// Socket.IO client for realtime backend pushes. Connects lazily and
/// re-authenticates from the in-memory access token.
class SocketService {
  SocketService(this._ref);

  final Ref _ref;
  io.Socket? _socket;
  bool _connecting = false;

  final _controller = StreamController<SocketMessage>.broadcast();
  final _verificationController =
      StreamController<Map<String, dynamic>>.broadcast();

  Stream<SocketMessage> get messages => _controller.stream;

  /// All `verification:result` payloads. VerifyController filters by id.
  Stream<Map<String, dynamic>> get verificationResults =>
      _verificationController.stream;

  Stream<Map<String, dynamic>> verificationResult(String verificationId) {
    return verificationResults.where(
      (data) => data['verificationId']?.toString() == verificationId,
    );
  }

  Future<void> connect() async {
    if (_socket != null || _connecting) return;
    _connecting = true;
    try {
      final token = _ref.read(inMemoryTokenStoreProvider).accessTokenOrNull;
      const base = AppEnv.apiBaseUrl;
      // AppEnv.apiBaseUrl is .../api/v1; socket.io lives at the origin.
      final origin = Uri.parse(base).origin;

      final socket = io.io(
        origin,
        io.OptionBuilder()
            .setTransports(['websocket'])
            .disableAutoConnect()
            .setAuth({'token': token})
            .setExtraHeaders({
              if (token != null) 'Authorization': 'Bearer $token',
            })
            .enableReconnection()
            .setReconnectionDelay(1000)
            .setReconnectionDelayMax(5000)
            .build(),
      );

      socket.onConnect((_) {});
      socket.onDisconnect((_) {});
      socket.onConnectError((_) {});

      socket.on('credits', (data) => _emitTopic(SocketTopic.credits, data));
      socket.on(
          'transactions', (data) => _emitTopic(SocketTopic.transactions, data));
      socket.on('verification:result', (data) {
        final map = _asMap(data);
        if (map.isNotEmpty) _verificationController.add(map);
      });

      socket.connect();
      _socket = socket;
    } catch (_) {
      // Socket unavailable; callers fall back to polling.
    } finally {
      _connecting = false;
    }
  }

  Future<void> disconnect() async {
    final socket = _socket;
    _socket = null;
    socket?.dispose();
  }

  void _emitTopic(SocketTopic topic, dynamic data) {
    final map = _asMap(data);
    _controller.add(SocketMessage(topic: topic, data: map));
  }

  Map<String, dynamic> _asMap(dynamic data) {
    if (data is Map<String, dynamic>) return Map<String, dynamic>.from(data);
    if (data is Map) {
      return data.map((k, v) => MapEntry(k.toString(), v));
    }
    return <String, dynamic>{};
  }
}

final socketServiceProvider = Provider<SocketService>((ref) {
  final service = SocketService(ref);
  ref.onDispose(() {
    service.disconnect();
  });
  return service;
});

final socketMessagesProvider = StreamProvider<SocketMessage>((ref) {
  final service = ref.watch(socketServiceProvider);
  service.connect();
  return service.messages;
});

final verificationResultsProvider = StreamProvider<Map<String, dynamic>>((ref) {
  final service = ref.watch(socketServiceProvider);
  service.connect();
  return service.verificationResults;
});
