import fs from 'fs';

const filePath = '/var/www/wapi-frontend/src/components/campaigns/wizard/CampaignWizard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const targetStr = `        const response = await createCampaign(finalPayload).unwrap();
        if (response.success) {
          toast.success(t("campaign_wizard_created_success"));
          if (isDirectMode) {
            dispatch(chatApi.util.invalidateTags(["Messages", "Chats"]));
          }
        } else {
          toast.error(t("campaign_wizard_created_failed"));
        }`;

const replacementStr = `        const responsePromise = createCampaign(finalPayload).unwrap();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Request timed out. Please try again.")), 30000)
        );
        const response = (await Promise.race([responsePromise, timeoutPromise])) as any;
        if (response?.success) {
          toast.success(t("campaign_wizard_created_success"));
          if (isDirectMode) {
            dispatch(chatApi.util.invalidateTags(["Messages", "Chats"]));
          }
        } else {
          toast.error(response?.message || t("campaign_wizard_created_failed"));
        }`;

if (content.includes(targetStr)) {
  content = content.replace(targetStr, replacementStr);
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log("CampaignWizard.tsx patched successfully!");
} else {
  console.log("Target string not found in CampaignWizard.tsx");
}
