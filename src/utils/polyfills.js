// 检测浏览器是否原生支持 Object.hasOwn
if (!Object.hasOwn) {
    // 如果不支持，则添加 polyfill
    Object.hasOwn = function (obj, prop) {
        // 利用已有的 hasOwnProperty 方法实现相同功能
        return Object.prototype.hasOwnProperty.call(obj, prop);
    };
}