# TODO:

##### `iow`: input/output/wire
- `iows`: inputs/outputs/wires

#### 1. `raw.json`: iows = `x`
#### 2. `calculated.json`/`calculated.fault-injected.json`: iows = `0/1`
#### 3. `raw.fault-injected.json`: one iow = `{o/1}` and others iows = `x`


## `@/src/`:

- [x] 1. `./file-manager.ts`
- READING and WRITING files
- `@/files/...files-are-here...`
- files:
  - `raw.json` no needed!
  - `calculated.json` no needed!
  - `raw.fault-injected.json` no needed!
  - `calculated.fault-injected.json` no needed!
  - `results.json`

- [x] 2. `./parsers/verilog.ts`
- Parsing verilog (.v) strucural codes.
- Extracts gates, inputs, outputs, and wires.
- Returns `raw.json` circuit data.

- [x] 3. `./fanout-resolver.ts`
- Receives `raw.json`.
- Detects FANOUTs and update `raw.json` data by inserting buffers.
- Updating gates inputs to new buffers outputs.
- Returns new `raw.json` data.

- [x] 4. `./test-vector-generator.ts`
- Receives number of inputs.
- Generates all possible test-vectors based on circuit inputs.
- Configurable:
  - -1: Generate all possible vectors (default).
  - n: Generate n test vectors.
- Ordering:
  - 1: Ascending order (default).
  - 0: Random order.
  - -1: Descending order.
- Returns test-vectors(eg:["0","1","1","0"]) arrays.

- [x] 5. `./logic-simulator.ts`
- Receives (`raw.json`/`raw.fault-injected.json` data + one test-vector).
- Returns `calculated.json`/`calculated.fault-injected.json` data (iows are 0/1).

- [x] 6. `./fault-injector.ts`
- Receives `calculated.json` data and a iow name.
- Invert an iow value 0->1 or 1->0 (fault inject).
- Change other iows values to X.
- Returns `fault-injected.json` value.


- [x] 7. `./fault-checker.ts`
- Receives `calculated.fault-injected.raw` and `calculated.json` data.
- Compares two circuits datas.
- Identifies faults in the circuit.
- Returns an `Object`:
  - Failure(st0/st1) to the output? : boolean
  - faults: { iowName:"st0 | st1" }


- [x] 8. UPDATE README


- [x] 9. Save each test-vector->new Faults+failure??
