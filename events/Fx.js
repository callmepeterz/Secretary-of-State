const { Events, Message, MessageFlags, ActionRowBuilder, ComponentType, ButtonStyle } = require('discord.js');
const { fx } = require("../util/fx.js");

module.exports = {
    name: Events.MessageCreate,
    once: false,

    /**
     * @param {Message} message 
     */
    async execute(message){
        if(!message.content || message.author.bot) return;
        
        let {urlList, buttonUrl} = fx(message.content);
                console.log("url")
        console.log(urlList)
        console.log(buttonUrl)
        if(!urlList) return;

        const buttons = [
            new ActionRowBuilder({
                components: [
                    {
                        type: ComponentType.Button,
                        label: "💀",
                        style: ButtonStyle.Danger,
                        custom_id: "fx_delete",
                        disabled: false
                    },
                    {
                        type: ComponentType.Button,
                        label: "⟳",
                        style: ButtonStyle.Secondary,
                        custom_id: "fx_reload",
                        disabled: false
                    },
                    {
                        type: ComponentType.Button,
                        label: "Original Post",
                        style: ButtonStyle.Link,
                        url: buttonUrl,
                        disabled: false
                    },
                ]
            })
        ];

        message.reply({
            content: urlList.slice(0, 2000),
            allowedMentions: {users: [], roles: []},
            flags: [MessageFlags.SuppressNotifications],
            components: buttons
        })
        .then(() => message?.suppressEmbeds().catch(() => {}))
        .catch(() => {});
    },
};
