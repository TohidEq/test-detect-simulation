import { fanoutResolver } from "./fanout-resolver.js";
import { faultChecker } from "./fault-checker.js";
import { faultInjector } from "./fault-injector.js";
import { FileManager } from "./file-manager.js";
import { logicSimulator } from "./logic-simulator.js";
import { verilogParser } from "./parsers/verilog.js";
import { generateTestVector } from "./test-vector-generator.js";


// const x = process.env.NAME;
// console.log(x)

// const xx = new FileManager("./files/c-fanout.v");
const xx = new FileManager("./files/c-fanout.v");
const yy = await xx.read()
// console.log(yy)

// const zz = new FileManager("./files/a.txt");
// await zz.write("abcd\nefg")
// await zz.append("appended\ntest")


// console.log(verilogParser(yy))

const zz = fanoutResolver(verilogParser(yy));
const cc  = logicSimulator(zz, ["0", "0", "1"]);
const cc1 = faultInjector(cc, "a");
const cc11  = logicSimulator(cc1, ["0", "0", "1"]);
const cc2 = faultInjector(cc, "b");
const cc22  = logicSimulator(cc2, ["0", "0", "1"]);
const cc3 = faultInjector(cc, "c");
const cc33  = logicSimulator(cc3, ["0", "0", "1"]);
console.log(faultChecker(cc, cc11))
console.log(cc)
console.log(cc11)
// console.log(faultChecker(cc, cc22))
// console.log(faultChecker(cc, cc33))




// generateTestVector({ numberOfInputs: 4, howManyTestVectors: 10, ordering: -1})
