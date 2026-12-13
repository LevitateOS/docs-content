import type { DocsContent } from "../../types";
import { rich, bold, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";

const ember = DISTROS.find((d) => d.osId === "emberos")!;

export default {
	title: "EmberOS",
	intro:
		"EmberOS is the headless server edition of the family: an independent operating system with no desktop environment at all, whose userland is built from Rocky Linux 10 RPM packages. Rocky Linux is a parts supplier only — not its installer, package manager, kernel or update channels, none of which EmberOS uses.",
	sections: [
		{
			title: "What It Is",
			content: [
				{
					type: "text",
					content: rich`EmberOS boots to a text login on the consoles and the serial console, and is administered over SSH and the shell. It has no display manager, no login screen, no desktop session and no graphical applications: no ${code("reclogin")}, no ${code("recab-gui")}, no ${code("updater-gui")}. Its base is glibc and systemd with the long-term-support kernel line, locked package by package from Rocky Linux 10.2's BaseOS and AppStream vault repositories, each RPM checked against its repository checksum and signing key.`,
				},
				{
					type: "list",
					items: [
						rich`${bold("Independent, built from Rocky Linux 10 RPMs.")} The installer, the ${code("rec*")} tools, A/B booting and Recipe are our own; never describe EmberOS as based on or derived from Rocky Linux.`,
						rich`${bold("Software through Recipe.")} Everything above the minimal base — the default server groups and anything an operator installs — comes through Recipe with a receipt, so it can be removed or replaced. There is no ${code("dnf")} on an EmberOS system.`,
						rich`${bold("Updates.")} An A/B installation updates through ${code("recab")} (the booted root is locked, changes land in the other root); a mutable single-root installation updates through ${code("recupdate")} and never carries recab's A/B machinery.`,
					],
				},
			],
		},
		{
			title: "The Default Server Software",
			content: [
				{
					type: "text",
					content: rich`Like the desktop variants, EmberOS installs its default set through Recipe during installation, from the release's category parts: ${ember.desktop.recipes.join(", ")}. NetworkManager brings wired networking up (a headless server carries no laptop WiFi/Bluetooth stack), ${code("firewalld")} is the firewall, ${code("man-db")} the manuals, and the filesystems group carries the server tools (XFS, LVM, mdadm, parted, exFAT) that Rocky Linux packages. Generic command-line recipes in the catalog — ${code("ripgrep")}, ${code("bat")}, ${code("jq")}, ${code("btop")}, ${code("fzf")} and the rest — install on EmberOS exactly as on LevitateOS; desktop-only recipes are not offered there.`,
				},
				{
					type: "text",
					content: rich`The QEMU guest agent is ${code("recguest")}, our own tool in the base system, started only where the virtio port exists — EmberOS does not install the upstream ${code("qemu-guest-agent")} or SPICE's ${code("spice-vdagent")}.`,
				},
			],
		},
		{
			title: "Remote Administration",
			content: [
				{
					type: "text",
					content: rich`OpenSSH's server is in the base system. Enable ${code("sshd")} in the boot step's services page during installation (or later with ${code("systemctl enable --now sshd")}); it is not started until you enable it. Services are managed with ${code("systemctl")}, networks with ${code("nmcli")}, and the ${code("recweb")} web console — built for Recipe, ${code("recab")} and ${code("recupdate")} — in the base system and socket-activated on port 9090 — administers the same state from a browser. Open that port with the firewalld ${code("recweb")} service when you want it reachable.`,
				},
				{
					type: "text",
					content: rich`Installation is the same steps as the other variants (the install screen, or the ${code("recpart")}/${code("recstrap")}/${code("recsetup")} commands by hand), with no desktop questions: ${code("system-setup")} never asks about automatic login or a guest session on EmberOS. See ${link("Installation", "/docs/installation")} and ${link("Post-Installation", "/docs/post-installation")}.`,
				},
			],
		},
	],
} satisfies DocsContent;
