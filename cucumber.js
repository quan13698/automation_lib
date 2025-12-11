export default {
  default: {
    paths: ["features/**/*.feature"],
    require: ["features/step-definitions/**/*.ts"],
    requireModule: ["ts-node/esm"],
    format: ["progress", "html:cucumber-report.html"],
    formatOptions: { snippetInterface: "async-await" }
  }
};
