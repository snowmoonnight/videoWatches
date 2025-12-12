/**
 * 设备指纹生成器
 * 用于唯一标识用户设备
 */
class DeviceFingerprint {
    /**
     * 生成设备指纹
     * 结合多个设备特征生成唯一标识
     */
    static generate() {
        const components = {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            screenResolution: `${screen.width}x${screen.height}`,
            colorDepth: screen.colorDepth,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timezoneOffset: new Date().getTimezoneOffset(),
            hardwareConcurrency: navigator.hardwareConcurrency || 'unknown',
            maxTouchPoints: navigator.maxTouchPoints || 0,
            cookieEnabled: navigator.cookieEnabled,
            doNotTrack: navigator.doNotTrack || 'unknown',
        };

        // 添加 Canvas 指纹（如果可能）
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            ctx.textBaseline = 'top';
            ctx.font = '14px Arial';
            ctx.fillText('Device fingerprint', 2, 2);
            components.canvasHash = canvas.toDataURL().substring(0, 50);
        } catch (e) {
            components.canvasHash = 'not_available';
        }

        // 添加 WebGL 指纹（如果可能）
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl) {
                const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
                if (debugInfo) {
                    components.webglVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
                    components.webglRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
                }
            }
        } catch (e) {
            // WebGL 不可用
        }

        // 生成哈希值
        const fingerprintString = JSON.stringify(components);
        return this.hashCode(fingerprintString);
    }

    /**
     * 简单的字符串哈希函数
     */
    static hashCode(str) {
        let hash = 0;
        if (str.length === 0) return hash;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 转换为32位整数
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * 获取存储的指纹或生成新指纹
     */
    static getOrCreate() {
        const storageKey = 'device_fingerprint';
        
        // 先检查 LocalStorage
        let fingerprint = localStorage.getItem(storageKey);
        if (fingerprint) {
            return fingerprint;
        }

        // 再检查 Cookie
        fingerprint = this.getCookie(storageKey);
        if (fingerprint) {
            localStorage.setItem(storageKey, fingerprint);
            return fingerprint;
        }

        // 生成新指纹
        fingerprint = this.generate();
        
        // 同时存储到 LocalStorage 和 Cookie
        localStorage.setItem(storageKey, fingerprint);
        this.setCookie(storageKey, fingerprint, 365); // 保存365天

        return fingerprint;
    }

    /**
     * 设置 Cookie
     */
    static setCookie(name, value, days) {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
    }

    /**
     * 获取 Cookie
     */
    static getCookie(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    }
}

