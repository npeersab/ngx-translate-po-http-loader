// Minimal type declarations for Node's built-in test runner and the assert
// module. TypeScript 2.7.2 does not know these modules, and the project
// deliberately has no test framework or @types dependency.
declare module 'node:test' {
	export function describe(name: string, fn: () => void): void;
	export function it(name: string, fn: () => void | Promise<void>): void;
}

declare module 'assert' {
	export function ok(value: any, message?: string): void;
	export function strictEqual(actual: any, expected: any, message?: string): void;
	export function deepStrictEqual(actual: any, expected: any, message?: string): void;
}
