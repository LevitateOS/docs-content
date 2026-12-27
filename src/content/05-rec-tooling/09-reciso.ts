import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { TOOL_HELP } from "../../tool-help";

export default {
	title: "reciso",
	intro: "Create bootable UEFI ISOs from kernel, initramfs, and EROFS rootfs.",
	sections: [
		{
			title: "Overview",
			content: [
				{
					type: "text",
					content: rich`${code("reciso")} builds UEFI bootable media with systemd-boot and builds a UKI for each boot entry. The rootfs and live overlay images are files under ${code("live/")} in the ISO filesystem, which the live initramfs mounts. A ${code(".sha512")} checksum is written next to the ISO unless ${code("--no-checksum")}.`,
				},
			],
		},
		{
			title: "Usage",
			content: [
				{
					type: "text",
					content: rich`Options as printed by ${code("reciso --help")}:`,
				},
				{
					type: "code",
					language: "text",
					content: TOOL_HELP.reciso,
				},
			],
		},
		{
			title: "Requirements",
			content: [
				{
					type: "list",
					items: [
						rich`${code("systemd-boot")}`,
						rich`${code("xorriso")}`,
						rich`${code("mtools")}`,
						rich`${code("ukify")}`,
					],
				},
			],
		},
		{
			title: "See Also",
			content: [
				{
					type: "list",
					items: [rich`${link("recinit", "/docs/recinit")} - Build initramfs inputs`],
				},
			],
		},
	],
} satisfies DocsContent;
