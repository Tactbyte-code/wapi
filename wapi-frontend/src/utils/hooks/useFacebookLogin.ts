/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from "react";
import { useFacebookReady } from "@/src/app/FacebookSDKProvider";
import { useConnectFacebookMutation } from "@/src/redux/api/facebookApi";
import { toast } from "sonner";

export const useFacebookLogin = (onFinish?: (data: any) => void) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const fbReady = useFacebookReady();
  const [connectFacebook] = useConnectFacebookMutation();

  const startLogin = useCallback(() => {
    if (!fbReady || !window.FB) {
      toast.error("Facebook SDK is not ready yet.");
      return;
    }

    setIsConnecting(true);

    const loginOptions: any = {
      scope: "public_profile,pages_show_list,pages_messaging,pages_manage_metadata,pages_read_engagement",
      return_scopes: true,
    };

    window.FB.login(
      (res: any) => {
        const token = res.authResponse?.accessToken;
        const code = res.authResponse?.code;

        if (token || code) {
          const payload = token ? { access_token: token } : { code: code };
          const handleAuth = async () => {
            try {
              const response = await connectFacebook(payload).unwrap();
              toast.success(response.message || "Facebook connected successfully!");
              if (onFinish) {
                try {
                  onFinish(response);
                } catch (finishError) {
                  console.error("Error in onFinish callback:", finishError);
                }
              }
            } catch (error: any) {
              console.log(error);
              toast.error(error?.data?.error || "Failed to connect Facebook account.");
            } finally {
              setIsConnecting(false);
            }
          };
          handleAuth();
        } else {
          setIsConnecting(false);
          toast.error("Facebook login was cancelled or failed.");
        }
      },
      loginOptions
    );
  }, [fbReady, connectFacebook, onFinish]);

  return { startLogin, isConnecting, fbReady };
};
