import {GigaChatClientConfig} from "gigachat";

export type GigachatOptionsFn = (options?: GigaChatClientConfig) => Promise<GigaChatClientConfig>;
