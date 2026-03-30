export class VFSMutex {
  private locks = new Map<string, Promise<void>>();
  private activeLocks = new Map<string, string>(); // path -> agentId

  async acquire(path: string, agentId: string): Promise<() => void> {
    while (this.locks.has(path)) {
      await this.locks.get(path);
    }
    
    let release: () => void;
    const lockPromise = new Promise<void>((resolve) => {
      release = resolve;
    });
    
    this.locks.set(path, lockPromise);
    this.activeLocks.set(path, agentId);

    return () => {
      this.locks.delete(path);
      this.activeLocks.delete(path);
      release();
    };
  }

  getActiveLocks() {
    return Array.from(this.activeLocks.entries()).map(([path, agent]) => ({ path, agent }));
  }
}

export const globalMutex = new VFSMutex();
