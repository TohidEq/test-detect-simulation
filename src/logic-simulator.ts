import { colorText } from "./utils/color-text.js";
import { isLogAllow } from "./utils/log-handler.js";

export function bufferGate(input: string = "0"): string {
  return input;
}
export function notGate(input: string = "0"): string {
  return input === "0" ? "1" : "0";
}

export function andGate(inputs: Array<string> = ["1", "1", "0"]): string {
  return inputs.includes("0") ? "0" : "1";
}
export function nandGate(inputs: Array<string> = ["1", "1", "0"]): string {
  return notGate(andGate(inputs));
}

export function orGate(inputs: Array<string> = ["1", "1", "0"]): string {
  return inputs.includes("1") ? "1" : "0";
}
export function norGate(inputs: Array<string> = ["1", "1", "0"]): string {
  return notGate(orGate(inputs));
}

export function xorGate(inputs: Array<string> = ["1", "1", "0"]): string {
  const countOnes = inputs.filter((x) => x === "1").length;
  return countOnes % 2 == 1 ? "1" : "0";
}
export function xnorGate(inputs: Array<string>): string {
  return notGate(xorGate(inputs));
}

export function logicSimulator(
  circuitJson: Circuit,
  testVector: Array<LogicValue>,
  customComment: string = "",
): Circuit {
  isLogAllow() &&
    console.log(
      colorText("\n>> Start :: \t", "green"),
      colorText("logicSimulator"),
      customComment,
    );
  const cloneCircuitJson = structuredClone(circuitJson);
  const cloneTestVector = structuredClone(testVector);

  // getting inputs iows from circuitJson
  const inputsOnly = Object.entries(cloneCircuitJson.iows).filter(
    ([iowName, iow]) => iow.type === "input",
  );

  // forEach inputs and then giving values to inputs
  inputsOnly.forEach(([inputName, inputItem]) => {
    if (inputItem.value === "x") {
      cloneCircuitJson.iows[inputName]!.value =
        cloneTestVector.shift() as LogicValue;
    } else {
      // already has value 1/0
    }
  });
  // END INPUTS

  // START gates
  // we need a variable to save GATEs that are OK:(their output is not "x")
  // and if that (var.length == gatesOnly.length) then we can END our simulation
  const doneGates: string[] = []; // just saving gates names

  // finding gates
  const gatesOnly = Object.entries(cloneCircuitJson.gates);

  while (gatesOnly.length !== doneGates.length) {
    // forEach gates
    gatesOnly.forEach(([gateName, gateItself]) => {
      //getting gate input array
      const gateInputsArray = gateItself.inputs;

      // checking gate input arrays has correct values to calculate gate (to get output value)
      let gateGoodInputsValid = true;
      let gateCurrentOutputValue: LogicValue =
        cloneCircuitJson.iows[
          cloneCircuitJson.gates[gateName]!.out as LogicValue
        ]!.value;
      if (gateCurrentOutputValue === "x") {
        const arrayOfInputValues: LogicValue[] = [];
        gateInputsArray.forEach((gateInputName) => {
          const gateCurrentInputValue =
            cloneCircuitJson.iows[gateInputName]?.value;
          arrayOfInputValues.push(gateCurrentInputValue as LogicValue);
          if (gateCurrentInputValue === ("x" as LogicValue)) {
            gateGoodInputsValid = false;
          }
        });

        // if we have no "x" in gate inputs values, then we can run our simulation gate
        if (gateGoodInputsValid) {
          isLogAllow() &&
            console.log(
              colorText("\t\t>>-=> ", "red"),
              "(",
              colorText("logicSimulator"),
              ")\t :: ",
              colorText("Gate", "magenta"),

              colorText(`${gateName}`),
              " type:",
              colorText(gateItself.type),
              " outout name:",
              colorText(cloneCircuitJson.gates[gateName]!.out),
              " value:",
              colorText("'x' (undefined)", "cyan"),
            );

          isLogAllow() &&
            console.log(
              colorText("\t\t\t>>-=> ", "green"),
              "(",
              colorText("logicSimulator"),
              ")\t :: ",
              colorText("Gate", "magenta"),
              colorText(`${gateName}`) + "'s inputs are ok: ",
              "[" + colorText(gateItself.inputs.join(", ")) + "]",
              " values: [" +
                colorText(arrayOfInputValues.join(", "), "cyan") +
                "]",
            );
          switch (gateItself.type) {
            case "buffer":
              cloneCircuitJson.iows[gateItself.out]!.value = bufferGate(
                arrayOfInputValues[0],
              ) as LogicValue;
              break;
            case "not":
              cloneCircuitJson.iows[gateItself.out]!.value = notGate(
                arrayOfInputValues[0],
              ) as LogicValue;
              break;
            case "and":
              cloneCircuitJson.iows[gateItself.out]!.value = andGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "nand":
              cloneCircuitJson.iows[gateItself.out]!.value = nandGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "or":
              cloneCircuitJson.iows[gateItself.out]!.value = orGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "nor":
              cloneCircuitJson.iows[gateItself.out]!.value = norGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "xor":
              cloneCircuitJson.iows[gateItself.out]!.value = xorGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "xnor":
              cloneCircuitJson.iows[gateItself.out]!.value = xnorGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;

            default:
              cloneCircuitJson.iows[gateItself.out]!.value = andGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
          }
        }
      }

      // if current gate output is not "x" (1/0) then it must be add to doneGates
      if (
        gateGoodInputsValid ||
        cloneCircuitJson.iows[gateItself.out]!.value !== ("x" as LogicValue)
      ) {
        if (!doneGates.includes(gateName)) {
          isLogAllow() &&
            console.log(
              colorText("\t\t\t\t>>-=> ", "cyan"),
              "(",
              colorText("logicSimulator"),
              ")\t :: ",
              colorText("Gate", "magenta"),
              colorText(`${gateName}`) + "'s outout value updated to: ",
              colorText(cloneCircuitJson.iows[gateItself.out]!.value, "cyan"),
            );
          doneGates.push(gateName);
        }
      }
    }); // end of forEach on Gates
  }

  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("logicSimulator"),
      ")\t :: ",
      colorText("End Mapping Gates", "magenta"),
    );
  isLogAllow() &&
    console.log(
      colorText(">> End   :: \t", "green"),
      colorText("logicSimulator"),
      customComment,
    );

  return cloneCircuitJson;
}
