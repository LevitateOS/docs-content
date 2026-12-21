import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";

const ember = DISTROS.find((d) => d.osId === "emberos")!;

export default {
	title: "EmberOS",
	intro:
		"EmberOS is a server built to be run by your AI. It has no desktop: your AI works over SSH, and you can look in from your browser. Its userland is built from Rocky Linux 10 RPM packages. Rocky Linux supplies the parts. EmberOS does not use its installer, package manager, kernel or update channels. EmberOS is published as a preview.",
	sections: [
		{
			title: "What it is",
			content: [
				{
					type: "text",
					content: rich`EmberOS boots to a text login on the consoles and the serial console, and is administered over SSH and the shell. It has no display manager, no login screen, no desktop session and no graphical applications: no ${code("reclogin")}, no ${code("recab-gui")}, no ${code("updater-gui")}. Its base is glibc and systemd with the long-term-support kernel line, locked package by package from Rocky Linux 10.3's BaseOS and AppStream repositories (Rocky's vault once it has the release, until then Rocky's current path, with every pinned file kept in our own mirror), each RPM checked against its repository checksum and signing key.`,
				},
				{
					type: "list",
					items: [
						rich`EmberOS is built from Rocky Linux 10 RPMs and is independent of Rocky Linux. The installer, the ${code("rec*")} tools, A/B booting and Recipe are our own.`,
						rich`Software comes through Recipe. Everything above the minimal base, the default server groups and anything you install, arrives with a receipt, so it can be removed or replaced. There is no ${code("dnf")} on an EmberOS system.`,
						rich`Updates: an A/B installation updates through ${code("recab")} (the booted root is locked, changes land in the other root); a mutable single-root installation updates through ${code("recupdate")} and never carries recab's A/B machinery.`,
					],
				},
			],
		},
		{
			title: "The default server software",
			content: [
				{
					type: "text",
					content: rich`Like the desktop systems, EmberOS installs its default set through Recipe during installation, from the release's category parts: ${ember.desktop.recipes.join(", ")}. NetworkManager brings wired networking up (a headless server carries no laptop WiFi/Bluetooth stack), ${code("firewalld")} is the firewall, ${code("man-db")} the manuals, and the filesystems group carries the server tools (XFS, LVM, mdadm, parted, exFAT) that Rocky Linux packages. Generic command-line recipes in the catalog (${code("ripgrep")}, ${code("bat")}, ${code("jq")}, ${code("btop")}, ${code("fzf")} and the rest) install on EmberOS exactly as on LevitateOS; desktop-only recipes are not offered there.`,
				},
				{
					type: "text",
					content: rich`The QEMU guest agent is ${code("recguest")}, our own tool in the base system, started only where the virtio port exists. EmberOS does not install the upstream ${code("qemu-guest-agent")} or SPICE's ${code("spice-vdagent")}.`,
				},
			],
		},
		{
			title: "Remote administration",
			content: [
				{
					type: "text",
					content: rich`OpenSSH's server is in the base system. Enable ${code("sshd")} in the boot step's services page during installation (or later with ${code("systemctl enable --now sshd")}); it is not started until you enable it. Services are managed with ${code("systemctl")} and networks with ${code("nmcli")}.`,
				},
				{
					type: "text",
					content: rich`The ${code("recweb")} web console is the Recipe group ${code("web-console")}, part of the default set, so it can be removed like any other group: its socket is enabled and the service starts on first connection to port 9090. In a browser it covers Recipe, ${code("recab")}, ${code("recupdate")}, services, logs, disks, network, the firewall and a terminal. The firewall group opens port 9090/tcp in the public zone on EmberOS (a port, so the console works whether or not the firewalld service definition ${code("recweb")} that the group installs is used); removing web-console leaves the port open with nothing listening. Restrict port 9090 to trusted networks. A fresh EmberOS 1.1 install has not yet been checked by automated tests for the web console or its firewall rule.`,
				},
				{
					type: "text",
					content: rich`Installation is the same steps as the other systems' ISOs (the install screen, or the ${code("recpart")}/${code("recstrap")}/${code("recsetup")} commands by hand), with no desktop questions: ${code("system-setup")} never asks about automatic login or a guest session on EmberOS. See ${link("Installation", "/docs/installation")} and ${link("Post-Installation", "/docs/post-installation")}.`,
				},
			],
		},
	],
} satisfies DocsContent;
