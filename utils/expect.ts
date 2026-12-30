class Expect {
  private value: unknown;

  constructor(value: unknown) {
    this.value = value;
  }

  private formatValue(value: unknown): string {
    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    } else {
      return String(value);
    }
  }

  public toBe(expected: unknown) {
    if (this.value !== expected) {
      throw new Error(
        `Expected ${this.formatValue(this.value)} to be ${this.formatValue(
          expected
        )}`
      );
    }
  }

  public toEqual(expected: unknown) {
    if (JSON.stringify(this.value) !== JSON.stringify(expected)) {
      throw new Error(
        `Expected ${this.formatValue(this.value)} to be ${this.formatValue(
          expected
        )}`
      );
    }
  }
}

// Helper function to create an Expect instance
export function expect(value: unknown): Expect {
  return new Expect(value);
}
