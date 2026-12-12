import console from "console";
import { colorText } from "./utils/color-text.js";
import { isLogAllow } from "./utils/log-handler.js";

export function fanoutResolver(circuitJson: Circuit): Circuit {
  isLogAllow() &&
    console.log(
      colorText("\n>> Start :: \t", "green"),
      colorText("fanoutResolver"),
    );
  const cloneCircuitJson = structuredClone(circuitJson);
  // const newOutputList: string[] = [];
  // const gatesMustBeUpdateList: string[] = [];

  // We dont need Output so we use IW instead of IOW
  isLogAllow() &&
    console.log(
      colorText("\t>>-=> ", "cyan"),
      "(",
      colorText("fanoutResolver"),
      ")\t :: ",
      colorText("Map IOWs ", "magenta"),
      " (no outputs!)",
    );
  Object.entries(circuitJson.iows).map(([iwName, iw]) => {
    if (iw.type != "output") {
      // no output

      let gates: Record<string, number> = {};
      let totalUsedAsInputCount = 0;

      Object.entries(circuitJson.gates).forEach(([gateName, gate]) => {
        // count how many inputs of iwName it has...
        const count = gate.inputs.filter((input) => input === iwName).length;

        totalUsedAsInputCount += count;

        // save gate name and its needed inputs of same name
        // and if total count equal or more than 2, we will
        // create new buffers and update old gate inputs to new buffer outputs
        // (new buffer inputs are our iwName)
        if (count) gates[gateName] = count;
      });

      if (totalUsedAsInputCount >= 2) {
        isLogAllow() &&
          console.log(
            colorText("\t\t>>-=> ", "red"),
            "(",
            colorText("fanoutResolver"),
            ")\t :: ",
            colorText(`FANOUT_FOUND :: `, "magenta"),
            `\tinput/wire name:`,
            colorText(iwName),
          );

        // lets make new buffers and add it to the clonecircuit
        const newBuffersOutNameList: string[] = [];

        isLogAllow() &&
          console.log(
            colorText("\t\t\t>>-=> ", "green"),
            "(",
            colorText("fanoutResolver"),
            ")\t :: ",
            colorText(`Creating new Buffers`, "magenta"),
          );
        for (let i = 0; i < totalUsedAsInputCount; i++) {
          const bufferName = `Buf${Math.floor(Math.random() * 100000000)}fer`;
          const bufferOutName = `out_${bufferName}`;

          // bufferInput = iwName
          // bufferOutput = out+bufferName

          // add Buffer to the circuit
          cloneCircuitJson.gates[bufferName] = {
            type: "buffer",
            out: bufferOutName,
            inputs: [iwName],
          };

          // add output to the circuit
          cloneCircuitJson.iows[bufferOutName] = {
            type: "wire",
            value: "x",
          };

          newBuffersOutNameList.push(bufferOutName);
          isLogAllow() &&
            console.log(
              colorText("\t\t\t\t>> p.f \t", "cyan"),
              "(",
              colorText("fanoutResolver"),
              ")\t :: ",
              colorText(`Add new Buffer `, "magenta"),
              "BufferName: " +
                colorText(bufferName) +
                "\t OutName: " +
                colorText(bufferOutName),
            );
        } // end (FOR LOOP)
        isLogAllow() &&
          console.log(
            colorText("\t\t\t>>-=> ", "green"),
            "(",
            colorText("fanoutResolver"),
            ")\t :: ",
            colorText(`Update related GATES to`, "magenta"),
            colorText(" '" + iwName + "' "),
            colorText("input/wire", "magenta"),
          );
        isLogAllow() &&
          console.log(
            colorText("\n\t\t\t>>", "cyan"),
            colorText("Gates and inputs that need to change:\n\t\t\t"),
            gates,
          );

        isLogAllow() &&
          console.log(
            colorText("\t\t\t>>", "cyan"),
            colorText("New Buffers for these gates:\n\t\t\t"),
            newBuffersOutNameList,
          );
        isLogAllow() &&
          console.log(
            colorText("\n\t\t\t>>", "cyan"),
            colorText("START UPDATING GATE INPUTS..."),
          );
        while (newBuffersOutNameList.length) {
          Object.entries(gates).forEach(([gateName, numbersOfUpdateNeeds]) => {
            // update cloneCircuitJson.gatenames inputs . (numbersOfUpdateNeeds times)
            // > each time find first (input name==iwName) and update it to newBuffersOutNameListCounter[counterNewBuffersOutName]
            // > and then ++counterNewBuffersOutName

            const gateInputs = cloneCircuitJson.gates[gateName]?.inputs ?? [];

            gateInputs.forEach((gateInputName, index) => {
              if (gateInputName == iwName) {
                cloneCircuitJson.gates[gateName]!.inputs[index] =
                  newBuffersOutNameList.pop()!;
                isLogAllow() &&
                  console.log(
                    colorText("\t\t\t>>-=> ", "green"),
                    "(",
                    colorText("fanoutResolver"),
                    ")\t :: ",
                    colorText(`Gate (`, "magenta"),
                    gateName,
                    colorText(`) input chaged [`, "magenta"),
                    iwName,
                    colorText(`] to [`, "magenta"),
                    colorText(cloneCircuitJson.gates[gateName]!.inputs[index]),
                    colorText(`]`, "magenta"),
                  );
              }
            });
          });
        }
        isLogAllow() &&
          console.log(
            colorText("\t\t\t>>", "cyan"),
            colorText("END UPDATING GATE INPUTS\n"),
          );
      }
    }
  });

  isLogAllow() &&
    console.log(
      colorText("===--\t>> p.f \t", "cyan"),
      "(",
      colorText("fanoutResolver"),
      ")\t :: ",
      colorText("Start View (New Gates) :", "magenta"),
    );

  isLogAllow() && console.log(cloneCircuitJson.gates);

  isLogAllow() &&
    console.log(
      colorText("===--\t>> p.f \t", "cyan"),
      "(",
      colorText("fanoutResolver"),
      ")\t :: ",
      colorText("End View (New Gates)", "magenta"),
    );

  isLogAllow() &&
    console.log(
      colorText(">> End   :: \t", "green"),
      colorText("fanoutResolver"),
      "\n",
    );

  return cloneCircuitJson;
}
