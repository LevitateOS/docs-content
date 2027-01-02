import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { DISTROS } from "../../distros";

const ember = DISTROS.find((d) => d.osId === "emberos")!;

export default {
	title: "EmberOS",
	intro:
		"EmberOS is a server built to be run by your AI. It has no desktop: your AI works over SSH, and you can look in from your browser. Its userland is built from Rocky Linux 10 RPM packages. Rocky Linux supplies the parts. EmberOS does not use its installer, package manager, kernel or update channels. EmberOS 1.2 is the first production release; 1.0 and 1.1 were previews.",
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
					content: rich`Like the desktop systems, EmberOS installs its default set through Recipe during installation, from the release's category parts: ${ember.desktop.recipes.join(", ")}. NetworkManager brings wired networking up (a headless server carries no laptop WiFi/Bluetooth stack), ${code("recfirewall")} is the firewall (one file, ${code("/etc/recfirewall.toml")}, says what may come in, from where and why), ${code("man-db")} the manuals, the filesystems group carries the server tools (XFS, LVM, mdadm, parted, exFAT) that Rocky Linux packages, and ${code("backup")} installs ${code("restic")} for encrypted, versioned backups. Generic command-line recipes — shipped ones such as ${code("ripgrep")}, ${code("bat")}, ${code("jq")}, ${code("btop")}, ${code("fzf")} and the rest, and any you write or add — install on EmberOS exactly as on LevitateOS; a recipe that needs a desktop or another C library will not run there.`,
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
					content: rich`OpenSSH's server is in the base system. Enable ${code("sshd")} in the boot step's services page during installation (or later with ${code("systemctl enable --now sshd")}); it is not started until you enable it. Services are managed with ${code("systemctl")} and networks with ${code("nmcli")}. The shipped ${code("sshd_config.d/45-levitateos.conf")} (on 1.3, ${code("10-hardening.conf")}) refuses password root login, empty passwords and X11 forwarding, limits authentication tries and idle sessions, and leaves password login available for a fresh server that has no key yet. To allow keys only, see ${link("Post-Installation", "/docs/post-installation")}.`,
				},
				{
					type: "text",
					content: rich`The ${code("recweb")} web console is the Recipe group ${code("web-console")}, part of the default set, so it can be removed like any other group: its socket is enabled and the service starts on first connection to port 9090. In a browser it covers Recipe, ${code("recab")}, ${code("recupdate")}, services, logs, disks, network, the firewall and a terminal. The firewall leaves port 9090 closed by default; an administrator opens it for private addresses (${code('sudo recfirewall change open 9090/tcp --from private --why "Web console"')}) or reaches it through an SSH tunnel. After web-console is removed nothing listens there; an opening you made stays until you close it (${code("sudo recfirewall change close 9090/tcp")}).`,
				},
				{
					type: "text",
					content: rich`The base starts with kernel auditing enabled from boot (${code("audit=1")}) and a baseline rule set under ${code("/etc/audit/rules.d/")}, PAM failed-login lockout and password quality, module signature enforcement and kexec disabled, and integrity lockdown on installed systems. SELinux is built into the kernel but no policy is installed, so services run with systemd's limits rather than a mandatory access control policy. Installation is the same steps as the other systems' ISOs (the install screen, or the ${code("recpart")}/${code("recstrap")}/${code("recsetup")} commands by hand), with no desktop questions: ${code("system-setup")} never asks about automatic login or a guest session on EmberOS. See ${link("Installation", "/docs/installation")} and ${link("Post-Installation", "/docs/post-installation")}.`,
				},
			],
		},
	],
} satisfies DocsContent;
