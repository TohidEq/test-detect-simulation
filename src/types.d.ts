type IowType="input" | "output" | "wire"

type LogicValue = "0" | "1" | "x";

type GateType =
  "buffer" | "and"  | "or"  | "xor" |
  "not"    | "nand" | "nor" | "xnor";

type FaultType = "st0"|"st1"

interface Iow {
  type: IowType;
  value: LogicValue;
}

interface Gate {
  type: GateType;
  out: string;
  inputs: string[];
}

interface Circuit {
  iows: Record<string, Iow>,

  gates: Record<string, Gate>;
}

interface FaultCheckerResult {
  failure: boolean;
  faults: Record<string, FaultType[]>;
  //eg: {iowName:["st0", "st1"],iowName2:["st1"]}
}
