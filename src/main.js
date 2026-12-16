import "./styles/base.css";
import { mountApp } from "./app.js";

const appRoot = document.getElementById("app");
if (appRoot) {
  mountApp(appRoot);
}
