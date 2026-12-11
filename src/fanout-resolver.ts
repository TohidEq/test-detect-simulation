import console from "console";
import { colorText } from "./utils/color-text.js";

export function fanoutResolver(circuitJson: Circuit): any {
  console.log(colorText(">> Start :: \t","green"),"FanoutResolver")
  const cloneCircuitJson = structuredClone(circuitJson);
  // const newOutputList: string[] = [];
  // const gatesMustBeUpdateList: string[] = [];

  // We dont need Output so we use IW instead of IOW
  Object.entries(circuitJson.iows).map(([iwName, iw]) => {
    if (iw.type != "output") {
      // no output

      let gates: Record<string, number> = {};
      let totalUsedAsInputCount = 0;

      Object.entries(circuitJson.gates).forEach(([gateName, gate]) => {
        // count how many inputs of iwName it has...
        const count = gate.inputs.filter((input) =>
          input.includes(iwName),
        ).length;

        totalUsedAsInputCount += count;

        // save gate name and its needed inputs of same name
        // and if total count equal or more than 2, we will
        // create new buffers and update old gate inputs to new buffer outputs
        // (new buffer inputs are our iwName)
        if (count) gates[gateName] = count;
      });

      if (totalUsedAsInputCount >= 2) {
        console.log(`${colorText("Alert :: ")} FANOUT_FOUND for`)
        // lets make new buffers and add it to the clonecircuit
        const newBuffersOutNameList: string[] = [];

        console.log(`\nstart for: ${iwName}`);
        for (let i = 0; i < totalUsedAsInputCount; i++) {
          const bufferName = `Buf${Math.floor(Math.random() * 10000)}fer`;
          const bufferOutName = `out-${bufferName}`;

          // bufferInput = iwName
          // bufferOutput = out+bufferName

          // add Buffer to the circuit
          cloneCircuitJson.gates[bufferName] = {
            type: "buffer",
            out: bufferOutName,
            inputs: [iwName],
          };

          // add output to the circuit
          cloneCircuitJson.iows[`out-${bufferName}`] = {
            type: "wire",
            value: "x",
          };

          newBuffersOutNameList.push(bufferOutName);
          console.log(
            `new Buffers: ${bufferName}:{intpu: ${iwName}, output: ${bufferOutName} } has been aded to cloneCircuitJson`,
          );
        } // end (FOR LOOP)
        console.log(`end for: ${iwName}`);

        console.log("gates that need to be update");
        console.log(gates);
        console.log("newBuffersOutNameList");
        console.log(newBuffersOutNameList);

        while (newBuffersOutNameList.length) {
          console.log("while start");
          Object.entries(gates).forEach(([gateName, numbersOfUpdateNeeds]) => {
            // update cloneCircuitJson.gatenames inputs . (numbersOfUpdateNeeds times)
            // > each time find first (input name==iwName) and update it to newBuffersOutNameListCounter[counterNewBuffersOutName]
            // > and then ++counterNewBuffersOutName

            const gateInputs = cloneCircuitJson.gates[gateName]?.inputs ?? [];

            console.log(gateInputs);

            gateInputs.forEach((gateInputName, index) => {
              console.log(index, gateInputName);
              if (gateInputName == iwName) {
                cloneCircuitJson.gates[gateName]!.inputs[index] =
                  newBuffersOutNameList.pop()!;
              }
            });
          });
          console.log("while end");
        }
        console.log("while done");
      }
    }
  });

  console.log("\nNEW GATES");
  Object.entries(cloneCircuitJson.gates).forEach(([g1, g2])=> {
    console.log(g1,g2)
  })

  console.log(colorText(">> End   :: \t","green"),"FanoutResolver")
}
