import { fanoutResolver } from "./fanout-resolver.js";
import { faultChecker } from "./fault-checker.js";
import { faultInjector } from "./fault-injector.js";
import { FileManager } from "./file-manager.js";
import { logicSimulator } from "./logic-simulator.js";
import { verilogParser } from "./parsers/verilog.js";
import { generateTestVector } from "./test-vector-generator.js";
import { isLogAllow } from "./utils/log-handler.js";

/*
 * 1. list of all IOWs (type: FaultCheckerResult)
 *   {
 *     testVectors:[all test-vectors],
 *     testVectorsTested:[tested test-vectors],
 *     faultsData:{
 *       failure:bool,
 *       faults:{ gateName:["st1","st0"] }
 *     }
 *   }
 * 2. list of our Test-Vectors (neede number of inputs btw)
 * 3. map Test-Vectors and try every gate faults on it
 * 4. if failure==true => add faults to our list
 */



const config = {
  workingFilesLocation: "./files/",
  structuralFile: "c-fanout.v",
  testVectorType: "PERCENT", // "PERCENT"  or  "NUMBER"
  testVectorsPercent: "100",
  testVectorNumber: "4",
  testVectors: "0",
};

function setConfigsFromEnv() {
  if (process.env.WORKING_FILES_LOCATION)
    config.workingFilesLocation = process.env.WORKING_FILES_LOCATION;
  if (process.env.STRUCTURAL_FILE)
    config.structuralFile = process.env.STRUCTURAL_FILE;
  if (process.env.TEST_VECTOR_TYPE)
    config.testVectorType = process.env.TEST_VECTOR_TYPE;
  if (process.env.TEST_VECTORS_PERCENT)
    config.testVectorsPercent = process.env.TEST_VECTORS_PERCENT;
  if (process.env.TEST_VECTORS_NUMBER)
    config.testVectorNumber = process.env.TEST_VECTORS_NUMBER;
}

// calculate test-vectors count based on percent/number type
function calculateTestVectors(numberOfInputs: number) {
  if (
    config.testVectorType === "PERCENT" &&
    config.testVectorsPercent !== "0"
  ) {
    const maxTestVectors = 2 ** numberOfInputs;
    config.testVectors =
      config.testVectorsPercent === "0"
        ? config.testVectorNumber
        : Math.max(
            1,
            Math.floor(
              (maxTestVectors* Number(config.testVectorsPercent)) / 100,
            ),
          ).toString();
  } else {
    // NUMBER
    config.testVectors = config.testVectorNumber;
  }
}

async function main() {

  setConfigsFromEnv();
  const fileUrl = config.workingFilesLocation+config.structuralFile

  const benchmarkFile = new FileManager(fileUrl);

  const benchmarkFileContent = await benchmarkFile.read();

  const benchmarkFileJson = fanoutResolver(verilogParser(benchmarkFileContent));

  const iowsArray = Object.entries(benchmarkFileJson.iows);


  // =============================================
  const numberOfInputs = iowsArray.filter( // ====
    ([iowName, iow]) => iow.type === "input", // =
  ).length; // ===================================
  calculateTestVectors(numberOfInputs); // =======
  // =============================================







  console.log(numberOfInputs);
  console.log(config.testVectors)

  console.log(iowsArray);

}

//  isLogAllow() && console.log(yy)

// const zz = new FileManager("./files/a.txt");
// await zz.write("abcd\nefg")
// await zz.append("appended\ntest")

//  isLogAllow() && console.log(verilogParser(yy))
//
// const zz = fanoutResolver(verilogParser(await benchmark_file.read()));
// const cc  = logicSimulator(zz, ["0", "0", "1"]);
// const cc1 = faultInjector(cc, "a");
// const cc11  = logicSimulator(cc1, ["0", "0", "1"]);
// const cc2 = faultInjector(cc, "b");
// const cc22  = logicSimulator(cc2, ["0", "0", "1"]);
// const cc3 = faultInjector(cc, "c");
// const cc33  = logicSimulator(cc3, ["0", "0", "1"]);
// console.log(faultChecker(cc, cc11))
// console.log(cc)
// console.log(cc11)
// isLogAllow() && console.log(faultChecker(cc, cc22))
//  isLogAllow() && console.log(faultChecker(cc, cc33))

// generateTestVector({ numberOfInputs: 4, howManyTestVectors: 10, ordering: -1})

main();
