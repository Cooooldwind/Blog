/**
 * Redefine 在每次启动时都会请求自己的版本检测接口。
 * 接口不可达时主题不会销毁未读完的响应，导致本地构建和 CI 进程挂住。
 * 这里只屏蔽这个可选检查，站点构建本身不依赖它。
 */
const https = require("https");
const { EventEmitter } = require("events");

const originalGet = https.get;

https.get = function patchedGet(url, options, callback) {
  if (typeof url === "string" && url.includes("redefine-version.ohevan.com")) {
    const request = new EventEmitter();
    request.setTimeout = () => request;
    request.destroy = () => request;
    process.nextTick(() => {
      request.emit("error", new Error("theme version check disabled"));
    });
    return request;
  }
  return originalGet.apply(this, arguments);
};
