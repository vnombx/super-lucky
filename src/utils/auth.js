import { ref, watchEffect } from "vue";
import { parseInviterFromUrl, bootstrapInviterFromUrl } from "./inviter";

/** 写入 localStorage 前始终保留 URL / 已有 inviter，避免 chainId 等字段覆盖邀请人 */
function mergeInviterInto(data) {
  const merged = { ...(data && typeof data === "object" ? data : {}) };
  const fromUrl = parseInviterFromUrl();
  if (fromUrl) {
    merged.inviter = fromUrl;
  } else if (merged.inviter) {
    merged.inviter = String(merged.inviter).toLowerCase();
  }
  return merged;
}

// 模块加载时先同步 URL 邀请人，再读内存，避免 watchEffect 用空对象覆盖
bootstrapInviterFromUrl();

const userInfo = ref({});

const loadUserInfo = () => {
  try {
    const stored = localStorage.getItem("userInfo");
    if (stored && stored !== "undefined" && stored !== "null") {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        userInfo.value = mergeInviterInto(parsed);
        return true;
      }
    }
    userInfo.value = mergeInviterInto({});
    return false;
  } catch (error) {
    console.error("加载userInfo失败:", error);
    userInfo.value = mergeInviterInto({});
    return false;
  }
};

loadUserInfo();

window.addEventListener("storage", (e) => {
  if (e.key === "userInfo") {
    loadUserInfo();
  }
});

watchEffect(() => {
  try {
    localStorage.setItem("userInfo", JSON.stringify(mergeInviterInto(userInfo.value)));
  } catch (error) {
    console.error("userInfo存入失败:", error);
  }
});

export function useUserInfoStorage() {
  // 设置数据（同步方法）
  const setLocalData = (key, value) => {
    // 确保key有效
    if (typeof key !== "string" || key.trim() === "") {
      console.error("无效的key值");
      return false;
    }

    userInfo.value = mergeInviterInto({
      ...userInfo.value,
      [key]: value,
    });
    return true;
  };

  // 异步设置数据并验证
  const setLocalDataAsync = (key, value) => {
    return new Promise((resolve) => {
      if (typeof key !== "string" || key.trim() === "") {
        console.error("无效的key值");
        resolve(false);
        return;
      }

      // 更新响应式数据
      userInfo.value = mergeInviterInto({
        ...userInfo.value,
        [key]: value,
      });

      // 强制同步写入并验证
      try {
        localStorage.setItem("userInfo", JSON.stringify(mergeInviterInto(userInfo.value)));
        const updated = JSON.parse(localStorage.getItem("userInfo") || "{}");
        const success = updated[key] === value;
        resolve(success);
      } catch (error) {
        console.error("写入localStorage失败:", error);
        resolve(false);
      }
    });
  };

  // 获取数据
  const getLocalData = (key) => {
    try {
      const stored = localStorage.getItem("userInfo");
      if (stored && stored !== "undefined" && stored !== "null") {
        const parsed = JSON.parse(stored);
        if (
          parsed &&
          typeof parsed === "object" &&
          Object.prototype.hasOwnProperty.call(parsed, key)
        ) {
          const value = parsed[key];
          if (userInfo.value[key] !== value) {
            userInfo.value = { ...userInfo.value, [key]: value };
          }
          return value;
        }
      }
      const currentValue = userInfo.value[key];
      return currentValue;
    } catch (error) {
      console.error("获取localStorage数据失败:", error);
      return userInfo.value[key];
    }
  };

  // 删除数据（同步方法）
  const deleteLocalData = (key) => {
    if (key) {
      const newUserInfo = { ...userInfo.value };
      delete newUserInfo[key];
      userInfo.value = newUserInfo;
    } else {
      clearSessionKeepInviter();
    }
  };

  /** 清空登录态但保留邀请人（切链/换钱包/401 时 URL 邀请码仍有效） */
  const clearSessionKeepInviter = () => {
    const inviter =
      getLocalData("inviter") || parseInviterFromUrl() || undefined;
    userInfo.value = inviter ? { inviter } : {};
    try {
      localStorage.setItem("userInfo", JSON.stringify(userInfo.value));
    } catch (error) {
      console.error("clearSessionKeepInviter failed:", error);
    }
  };

  // 异步删除数据并验证
  const deleteLocalDataAsync = (key) => {
    return new Promise((resolve) => {
      // 保存当前值用于验证
      const originalValue = key ? getLocalData(key) : { ...userInfo.value };

      try {
        // 执行删除操作
        if (key) {
          const newUserInfo = { ...userInfo.value };
          delete newUserInfo[key];
          userInfo.value = newUserInfo;
        } else {
          clearSessionKeepInviter();
        }

        // 强制写入并验证
        localStorage.setItem("userInfo", JSON.stringify(userInfo.value));
        const updated = JSON.parse(localStorage.getItem("userInfo") || "{}");

        let success;
        if (key) {
          // 验证单个键是否已删除
          success = !Object.prototype.hasOwnProperty.call(updated, key);
        } else {
          // 验证 session 已清（可保留 inviter）
          success =
            !updated.token &&
            !updated.signature &&
            Object.keys(updated).length <= 1;
        }

        resolve(success);
      } catch (error) {
        console.error("删除localStorage数据失败:", error);
        // 失败时恢复原始值
        if (key && originalValue !== undefined) {
          setLocalData(key, originalValue);
        } else if (!key && Object.keys(originalValue).length > 0) {
          userInfo.value = originalValue;
        }
        resolve(false);
      }
    });
  };

  return {
    userInfo,
    setLocalData,
    getLocalData,
    deleteLocalData,
    clearSessionKeepInviter,
    setLocalDataAsync,
    deleteLocalDataAsync,
    loadUserInfo,
  };
}
