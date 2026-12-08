import path from "node:path";

export const ORDER_DATA_DIR = process.env.ORDER_DATA_DIR
  ? path.resolve(/* turbopackIgnore: true */ process.env.ORDER_DATA_DIR)
  : path.join(process.cwd(), ".data");
