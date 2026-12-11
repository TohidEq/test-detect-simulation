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
): Circuit {
   isLogAllow() && console.log(
    colorText("\n>> Start :: \t", "green"),
    colorText("logicSimulator"),
  );

  const cloneCircuitJson = structuredClone(circuitJson);

  // get inputs and set 0/1s (test-vector)
  let testVectorCounter = 0;

   isLogAllow() && console.log(
    colorText("\t>>-=> ", "cyan"),
    "(",
    colorText("logicSimulator"),
    ")\t :: ",
    colorText("Getting/Mapping Inputs List", "magenta"),
  );
  Object.entries(cloneCircuitJson.iows)
    .filter(([iowName, iow]) => iow.type === "input")
    .forEach(([inputName, inputItem]) => {
      if (inputItem.value === "x") {
         isLogAllow() && console.log(
          colorText("\t\t>>-=> ", "red"),
          "(",
          colorText("logicSimulator"),
          ")\t :: ",
          colorText("Setting Input\t", "magenta"),
          colorText(`${testVectorCounter}.`),
          colorText(inputName),
          " value to ",
          colorText(testVector[testVectorCounter]!.toString()),
        );
        cloneCircuitJson.iows[inputName]!.value = testVector[
          testVectorCounter
        ] as LogicValue;
      } else {
         isLogAllow() && console.log(
          colorText("\t\t>>-=> ", "red"),
          "(",
          colorText("logicSimulator"),
          ")\t :: ",
          colorText("NO CHANGE Input\t", "red"),
          colorText(`${testVectorCounter}.`),
          colorText(inputName),
          " value WAS ",
          colorText(inputItem.value),
        );
      }
      testVectorCounter += 1;
    });

   isLogAllow() && console.log(
    colorText("\t>>-=> ", "cyan"),
    "(",
    colorText("logicSimulator"),
    ")\t :: ",
    colorText("End Inputs\n", "magenta"),
  );

  let allGates = Object.keys(cloneCircuitJson.gates);

  let allGatesCount = allGates.length;
  let doneGatesCount = 0;

  let doneGates: Array<string> = [];

   isLogAllow() && console.log(
    colorText("\t>>-=> ", "cyan"),
    "(",
    colorText("logicSimulator"),
    ")\t :: ",
    colorText("Start Mapping Gates", "magenta"),
  );
  let loopa = 0;
  let loopb = 0;
  while (doneGatesCount < allGatesCount) {
    allGates.forEach((gateName) => {
      doneGates = [];

      const gateType = cloneCircuitJson.gates[gateName]!.type;
      const gateInputNames = cloneCircuitJson.gates[gateName]!.inputs;
      const gateOutputName = cloneCircuitJson.gates[gateName]!.out;

      const gateOutputValue = cloneCircuitJson.iows[gateOutputName]!.value;

      if (gateOutputValue === "x") {
        let arrayOfInputValues: Array<string> = [];
        // checking input values of "GateName" if all of them include "1/0" then we go findout output

        // Get Input Values and save them as Array in "arrayOfInputValues"
        gateInputNames.forEach((gateInputName) => {
          arrayOfInputValues.push(cloneCircuitJson.iows[gateInputName]!.value);
        });

        //  Are Inputs Ok? no "x" means they are ok
        if (!arrayOfInputValues.includes("x")) {
           isLogAllow() && console.log(
            colorText("\t\t>>-=> ", "red"),
            "(",
            colorText("logicSimulator"),
            ")\t :: ",
            colorText("Gate", "magenta"),

            colorText(`${gateName}`),
            " type:",
            colorText(gateType),
            " outout name:",
            colorText(gateOutputName),
            " value:",
            colorText("'x' (undefined)","cyan"),
          );

           isLogAllow() && console.log(
            colorText("\t\t\t>>-=> ", "green"),
            "(",
            colorText("logicSimulator"),
            ")\t :: ",
            colorText("Gate", "magenta"),
            colorText(`${gateName}`) + "'s inputs are ok: ",
            "[" + colorText(gateInputNames.join(", ")) + "]",
            " values: [" + colorText(arrayOfInputValues.join(", "),"cyan") + "]",
          );
          // ALL GOOD. lets run GATES
          switch (gateType) {
            case "buffer":
              cloneCircuitJson.iows[gateOutputName]!.value = bufferGate(
                arrayOfInputValues[0],
              ) as LogicValue;
              break;
            case "not":
              cloneCircuitJson.iows[gateOutputName]!.value = notGate(
                arrayOfInputValues[0],
              ) as LogicValue;
              break;
            case "and":
              cloneCircuitJson.iows[gateOutputName]!.value = andGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "nand":
              cloneCircuitJson.iows[gateOutputName]!.value = nandGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "or":
              cloneCircuitJson.iows[gateOutputName]!.value = orGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "nor":
              cloneCircuitJson.iows[gateOutputName]!.value = norGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "xor":
              cloneCircuitJson.iows[gateOutputName]!.value = xorGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
            case "xnor":
              cloneCircuitJson.iows[gateOutputName]!.value = xnorGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;

            default:
              cloneCircuitJson.iows[gateOutputName]!.value = andGate(
                arrayOfInputValues,
              ) as LogicValue;
              break;
          }

           isLogAllow() && console.log(
            colorText("\t\t\t\t>>-=> ", "cyan"),
            "(",
            colorText("logicSimulator"),
            ")\t :: ",
            colorText("Gate", "magenta"),
            colorText(`${gateName}`) + "'s outout value updated to: ",
            colorText(cloneCircuitJson.iows[gateOutputName]!.value,"cyan"),
          );
           isLogAllow() && console.log()
        } else {
          //  isLogAllow() && console.log("gate has 'x' in its input")
        }
      }

      if (cloneCircuitJson.iows[gateOutputName]!.value !== "x") {
        doneGates.push(gateName);
      }
      doneGatesCount += doneGates.length;
    });
    allGates.filter((gateName) => doneGates.includes(gateName));
  }


   isLogAllow() && console.log(
    colorText("\t>>-=> ", "cyan"),
    "(",
    colorText("logicSimulator"),
    ")\t :: ",
    colorText("End Mapping Gates", "magenta"),
  );
   isLogAllow() && console.log(
    colorText(">> End   :: \t", "green"),
    colorText("logicSimulator"),
  );

  return cloneCircuitJson;
}
