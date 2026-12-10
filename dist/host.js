import {
  owners
} from "./chunk-I2FZQVKX.js";
import "./chunk-IHHUEBFA.js";
import "./chunk-TD7BUNHJ.js";

// src/host.ts
function getRealNode(domain, wrapper) {
  const owner = owners.get(domain);
  const entry = owner?.byWrapper.get(wrapper);
  if (owner && entry && owner.isLive(entry)) return entry.real;
}
export {
  getRealNode
};
