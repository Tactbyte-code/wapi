import axios from 'axios';

const FB_API_VERSION = 'v22.0';

class InstagramProvider {

    /** Build recipient selector for comment private replies or direct user messages. */
    buildRecipient(recipientId, options = {}) {
        return options.reply_to_comment_id
            ? { comment_id: options.reply_to_comment_id }
            : { id: recipientId };
    }

    /**
     * Post a Graph API messaging payload, retrying via the explicit IG/Page ID when
     * a Business System User token rejects `/me/messages` with subcode 33.
     */
    async postMessagePayload(pageAccessToken, payload, options = {}) {
        const baseUrl = pageAccessToken.startsWith('IGA') ? 'https://graph.instagram.com' : 'https://graph.facebook.com';
        const meUrl = `${baseUrl}/${FB_API_VERSION}/me/messages?access_token=${pageAccessToken}`;
        try {
            const response = await axios.post(meUrl, payload);
            return response.data;
        } catch (error) {
            const fbErr = error?.response?.data?.error;
            const shouldRetryWithAccountId = fbErr?.code === 100
                && fbErr?.error_subcode === 33
                && options?.account_id
                && String(options.account_id) !== 'me';
            if (!shouldRetryWithAccountId) {
                throw error;
            }
            const accountUrl = `${baseUrl}/${FB_API_VERSION}/${options.account_id}/messages?access_token=${pageAccessToken}`;
            const retryResponse = await axios.post(accountUrl, payload);
            return retryResponse.data;
        }
    }

    async sendTextMessage(pageAccessToken, recipientId, text, options = {}) {
        try {
            const payload = {
                recipient: this.buildRecipient(recipientId, options),
                message: { text: text }
            };
            if (options.messaging_type) payload.messaging_type = options.messaging_type;
            if (options.tag) payload.tag = options.tag;

            return await this.postMessagePayload(pageAccessToken, payload, options);
        } catch (error) {
            console.error('[InstagramProvider] Error sending text message:', JSON.stringify(error?.response?.data || {}, null, 2) || error.message);
            throw error;
        }
    }

    async sendMediaMessage(pageAccessToken, recipientId, messageType, fileUrl, options = {}) {
        try {
            let igMediaType = 'file';
            if (messageType === 'image') igMediaType = 'image';
            if (messageType === 'video') igMediaType = 'video';
            if (messageType === 'audio') igMediaType = 'audio';

            const payload = {
                recipient: this.buildRecipient(recipientId, options),
                message: {
                    attachment: {
                        type: igMediaType,
                        payload: {
                            url: fileUrl,
                            is_reusable: true
                        }
                    }
                }
            };
            if (options.messaging_type) payload.messaging_type = options.messaging_type;
            if (options.tag) payload.tag = options.tag;

            return await this.postMessagePayload(pageAccessToken, payload, options);
        } catch (error) {
            console.error(`[InstagramProvider] Error sending ${messageType}:`, JSON.stringify(error?.response?.data || {}, null, 2) || error.message);
            throw error;
        }
    }

    async sendInteractiveMessage(pageAccessToken, recipientId, text, buttons = [], imageUrl = null, options = {}) {
        try {
            const templateButtons = (buttons || []).slice(0, 3).map(btn => {
                if (btn.type === 'url' || btn.url || btn.type === 'web_url') {
                    return {
                        type: "web_url",
                        url: btn.url,
                        title: (btn.text || btn.title).substring(0, 20)
                    };
                }
                return {
                    type: "postback",
                    title: (btn.text || btn.title).substring(0, 20),
                    payload: btn.id || btn.payload || btn.text || btn.title
                };
            });

            const normalized = (text || "Message").replace(/\r\n/g, '\n').trim();
            let title = normalized;
            let subtitle = undefined;

            if (normalized.includes('\n\n')) {
                const parts = normalized.split('\n\n');
                title = parts[0].replace(/\n/g, ' ').trim().substring(0, 80);
                subtitle = parts.slice(1).join('\n\n').trim().substring(0, 80);
            } else if (normalized.includes('\n')) {
                const parts = normalized.split('\n');
                title = parts[0].trim().substring(0, 80);
                subtitle = parts.slice(1).join('\n').trim().substring(0, 80);
            } else if (normalized.length > 80) {
                title = normalized.substring(0, 80);
                subtitle = normalized.substring(80, 160);
            } else {
                title = normalized;
            }

            const element = {
                title: title
            };
            if (subtitle) {
                element.subtitle = subtitle;
            }

            if (templateButtons.length > 0) {
                element.buttons = templateButtons;
            }

            if (imageUrl) {
                element.image_url = imageUrl;
            }

            const payload = {
                recipient: this.buildRecipient(recipientId, options),
                message: {
                    attachment: {
                        type: "template",
                        payload: {
                            template_type: "generic",
                            elements: [element]
                        }
                    }
                }
            };
            if (options.messaging_type) payload.messaging_type = options.messaging_type;
            if (options.tag) payload.tag = options.tag;

            return await this.postMessagePayload(pageAccessToken, payload, options);
        } catch (error) {
            console.error('[InstagramProvider] Error sending interactive message:', JSON.stringify(error?.response?.data || {}, null, 2) || error.message);
            throw error;
        }
    }

    async sendCarouselMessage(pageAccessToken, recipientId, elements, options = {}) {
        try {
            const payload = {
                recipient: this.buildRecipient(recipientId, options),
                message: {
                    attachment: {
                        type: "template",
                        payload: {
                            template_type: "generic",
                            elements: elements
                        }
                    }
                }
            };
            if (options.messaging_type) payload.messaging_type = options.messaging_type;
            if (options.tag) payload.tag = options.tag;

            return await this.postMessagePayload(pageAccessToken, payload, options);
        } catch (error) {
            console.error('[InstagramProvider] Error sending carousel message:', JSON.stringify(error?.response?.data || {}, null, 2) || error.message);
            throw error;
        }
    }

    async sendReaction(pageAccessToken, recipientId, messageId, emoji, options = {}) {
        try {
            const payload = {
                recipient: { id: recipientId },
                sender_action: emoji ? "react" : "unreact",
                payload: {
                    message_id: messageId
                }
            };
            if (emoji) {
                payload.payload.reaction = emoji;
            }

            return await this.postMessagePayload(pageAccessToken, payload, options);
        } catch (error) {
            console.error('[InstagramProvider] Error sending reaction:', JSON.stringify(error?.response?.data || {}, null, 2) || error.message);
            throw error;
        }
    }

    async subscribePageToWebhook(pageId, pageAccessToken) {
        try {
            const baseUrl = pageAccessToken.startsWith('IGA') ? 'https://graph.instagram.com' : 'https://graph.facebook.com';
            const url = `${baseUrl}/${FB_API_VERSION}/${pageId}/subscribed_apps`;

            const response = await axios.post(url, null, {
                params: {
                    subscribed_fields: 'messages,messaging_postbacks,message_reactions,messaging_seen,comments,live_comments,mentions',
                    access_token: pageAccessToken
                }
            });
            return response.data;
        } catch (error) {
            console.error('[InstagramProvider] Error subscribing instagram webhook:', JSON.stringify(error?.response?.data || {}, null, 2) || error.message);
            throw error;
        }
    }
}

export default new InstagramProvider();
