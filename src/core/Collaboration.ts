import * as Y from 'yjs';

export class WaeCollaboration {
  public doc: Y.Doc;
  public awareness: Map<number, any>;

  constructor() {
    this.doc = new Y.Doc();
    this.awareness = new Map();
    // Fase 3: Levantamiento de servidor de señalización WebRTC
    // Mock implementation for architecture demonstration
    console.log('[WebRTC] Signaling server connected. Yjs CRDT Node active.');
  }

  public getConnectedNodes() {
    return this.awareness.size + 1; // Self + others
  }
}

export const globalCollaboration = new WaeCollaboration();
