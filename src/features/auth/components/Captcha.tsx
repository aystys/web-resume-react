import React, { useState, useEffect } from 'react';
import GoCaptcha from 'go-captcha-react';
import { captchaApi } from '@/shared/services/httpClient';
import { DtoCaptchaGetRsp, DtoCaptchaVerifyReq } from '@/shared/services/gen/data-contracts';

// 定义验证码事件数据类型
interface ClickDot {
  x: number;
  y: number;
}

type ClickDots = ClickDot[];

interface SlidePoint {
  x: number;
  y: number;
}

interface CaptchaProps {
  onVerifySuccess?: (token: string) => void;
  onVerifyFail?: () => void;
}

const Captcha: React.FC<CaptchaProps> = ({ onVerifySuccess, onVerifyFail }) => {
  const [captchaData, setCaptchaData] = useState<DtoCaptchaGetRsp | null>(null);
  const [loading, setLoading] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);

  const fetchCaptcha = async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await captchaApi.captchaGet();
      setCaptchaData(res);
      setCaptchaKey((prev) => prev + 1);
    } catch (error) {
      console.error('获取验证码失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (
    reqData: Partial<Omit<DtoCaptchaVerifyReq, 'captchaId' | 'mode'>>,
    reset: () => void,
  ): Promise<void> => {
    if (!captchaData) return;
    const verifyReq: DtoCaptchaVerifyReq = {
      captchaId: captchaData.captchaId,
      mode: captchaData.mode,
      ...reqData,
    };
    try {
      const res = await captchaApi.captchaVerify(verifyReq);
      if (res.pass && res.token) {
        onVerifySuccess?.(res.token);
        setCaptchaData(null);
      } else {
        onVerifyFail?.();
        reset();
        fetchCaptcha();
      }
    } catch (error) {
      console.error('校验失败:', error);
      reset();
    }
  };

  useEffect(() => {
    fetchCaptcha();
  }, []);

  if (!captchaData) {
    return <div>加载验证码...</div>;
  }

  const { mode, image, thumb, title, thumbY, thumbWidth, thumbHeight, width, height } = captchaData;

  // 直接使用后端返回的宽高构建配置
  const config = {
    width: width,
    height: height,
    thumbWidth: mode === 'rotate' ? undefined : thumbWidth,
    thumbHeight: mode === 'rotate' ? undefined : thumbHeight,
    size: mode === 'rotate' ? width : undefined,
    showTheme: true,
    title: title || '请完成验证',
  };

  return (
    <div className="captcha-container">
      {loading ? (
        <div>加载中...</div>
      ) : mode === 'click' ? (
        <GoCaptcha.Click
          key={`click-${captchaKey}`}
          config={config}
          events={{
            refresh: fetchCaptcha,
            close: () => setCaptchaData(null),
            confirm: (dots: ClickDots, reset: () => void) => handleVerify({ dots }, reset),
          }}
          data={{ image, thumb }}
        />
      ) : mode === 'slide' ? (
        <GoCaptcha.Slide
          key={`slide-${captchaKey}`}
          config={config}
          events={{
            refresh: fetchCaptcha,
            close: () => setCaptchaData(null),
            confirm: (point: SlidePoint, reset: () => void) =>
              handleVerify({ x: point.x, y: point.y }, reset),
          }}
          data={{
            image,
            thumb,
            thumbX: 0,
            thumbY: thumbY || 0,
            thumbWidth: thumbWidth || 40,
            thumbHeight: thumbHeight || 40,
          }}
        />
      ) : mode === 'rotate' ? (
        <GoCaptcha.Rotate
          key={`rotate-${captchaKey}`}
          config={config}
          events={{
            refresh: fetchCaptcha,
            close: () => setCaptchaData(null),
            confirm: (angle: number, reset: () => void) =>
              handleVerify({ angle }, reset),
          }}
          data={{
            image,
            thumb,
            thumbSize: thumbWidth,
          }}
        />
      ) : (
        <div>不支持的验证码类型</div>
      )}
    </div>
  );
};

export default Captcha;