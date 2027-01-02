import { distroPage } from "../../types";
import { rich, code, link } from "../../rich-text";
import { admin, DESKTOP_NAME, PAGE_TITLES, pageLink, RECIPE, services } from "../../pages";

export default distroPage((d) => ({
	title: PAGE_TITLES["post-installation"],
	intro: rich`Sign in, install your agent and let it take over. This page also shows how to do everything yourself. Administrative commands go through ${code(admin(d))}.`,
	sections: [
		{
			title: "Your agent",
			content: [
				{
					type: "list",
					items: [
						rich`Install an agent with Recipe: ${code("recipe install claude-code")} (also ${code("codex")}, ${code("opencode")} and others). For another agent, your agent writes its recipe and installs it the same way.`,
						rich`Start it. It finds this computer's MCP server, ${code(d.osId === "levitateos" ? "levitate" : d.osId === "emberos" ? "ember" : "acorn")}, by itself.${d.osId === "emberos" ? " EmberOS 1.2 has been tested with this on an install with one root, not on an A/B one." : ""}`,
						rich`To let it use ${code("sudo")}, start it with ${code("recagent run claude")} instead (or ${code("recagent run codex")}, or another program). ${code("sudo")} inside it then asks for no password, while your own terminals keep asking. From recagent 0.5.0, ${code("recagent run")} asks for your password once at each start.${d.osId === "acornos" ? " AcornOS 1.1 does not have this yet; a newer AcornOS does." : ""}`,
						rich`Allow it to change the system once: ${code(`${admin(d)} recmcp allow change`)}. It lasts 8 hours; ${code(`${admin(d)} recmcp allow none`)} takes it back.`,
					],
				},
			],
		},
		{
			title: d.profile.desktop === "none" ? "Login and Remote Access" : "Desktop",
			content: [
				{
					type: "text",
					content:
						d.profile.desktop === "none"
							? rich`${d.osName} is headless: there is no desktop environment and no login screen. Log in at a text prompt on the console (or over the serial console), or enable ${code("sshd")} in the boot step's services page during installation to reach the machine over SSH. All configuration is text and command line, and the ${code("recweb")} web console (the ${code("web-console")} group, installed with the default set; its socket is enabled and the service starts on first connection to port 9090) administers the same Recipe and ${code("recab")}/${code("recupdate")} state from a browser. The firewall leaves port 9090 closed by default: open it for private addresses with ${code('sudo recfirewall change open 9090/tcp --from private --why "Web console"')}, or reach it through an SSH tunnel. Remove the group with Recipe if you do not want the console. Software still comes through Recipe with a receipt, so any of it can be removed or replaced later.`
							: `The desktop edition uses ${DESKTOP_NAME[d.profile.desktop]}. Open the applications menu with the icon at the bottom left. The desktop is software installed through Recipe, like the apps: Recipe lists it, and you can remove it or install a different desktop there. Removing the last desktop is allowed and leaves a text login. Recipe is the window for managing software from every source, including recipes you write; its list shows the recipes your sources have, not everything that exists. Recab shows the two roots: the booted one, locked, and the other, unlocked; Recdirstat shows where disk space goes. The screenshots on the website show development previews with sample data.`,
				},
			],
		},
		{
			title: "Sign in with keys only",
			content: [
				{
					type: "text",
					content: rich`The SSH server is off until you enable ${code("sshd")}, and then it takes passwords, so that a new computer without a key can be reached. To allow keys only, first put your key on this computer and see that it works.`,
				},
				{
					type: "command",
					language: "bash",
					description:
						"On the computer you connect from (skip ssh-keygen if you have a key already)",
					command: [
						"ssh-keygen -t ed25519",
						"ssh-copy-id USER@HOST",
						"ssh -o PreferredAuthentications=publickey USER@HOST",
					],
				},
				{
					type: "text",
					content:
						"The last command must sign you in. Keep that session open, and turn passwords off on this computer.",
				},
				{
					type: "command",
					language: "bash",
					description: "Turn password sign-in off, check the result and load it",
					command: [
						`printf 'PasswordAuthentication no\\nKbdInteractiveAuthentication no\\n' | ${admin(d)} tee /etc/ssh/sshd_config.d/05-keys-only.conf`,
						`${admin(d)} sshd -T | grep -Ei '^(passwordauthentication|kbdinteractiveauthentication) '`,
						d.profile.init === "systemd"
							? `${admin(d)} systemctl reload sshd`
							: `${admin(d)} rc-service sshd reload`,
					],
				},
				{
					type: "text",
					content: rich`Both lines must say ${code("no")}. Then open one more session from the other computer to see that the key still signs you in. ${code("sshd")} keeps the first value it reads, which is why the file's name starts with ${code("05")}: it is read before the system's own file. To allow passwords again, remove the file and reload.`,
				},
			],
		},
		{
			title: "Services",
			content: [
				{
					type: "command",
					language: "bash",
					description: "Show the services and whether they run",
					command: services(d).list,
				},
				{
					type: "command",
					language: "bash",
					description: "Start a service now and at every boot",
					command: services(d).enable("SERVICE"),
				},
				{
					type: "text",
					content: rich`Enabling a service writes to ${code("/etc")}, which is writable on A/B installations too (see Settings below), so it works the same on both kinds of installation.`,
				},
				...(d.profile.init === "openrc"
					? [
							{
								type: "text" as const,
								content: rich`The system log is ${code("/var/log/messages")}.`,
							},
							{
								type: "text" as const,
								content: rich`When a program crashes, the log says which one, by which signal and where in the program: search for ${code("crash-record")}. The full report and the core for ${code("gdb")} are in ${code("/var/lib/crashes")}, which only root can read, for 14 days and up to 1 GiB.`,
							},
						]
					: []),
			],
		},
		{
			title: "Settings",
			content: [
				{
					type: "text",
					content: rich`On an A/B installation, ${code("/etc")} is this computer's settings: one set, shared by root A and root B, stored in ${code("/var/lib/recab/etc/upper")} and kept across every copy and update. Change settings as on any Linux system, for example with ${code("passwd")}, ${code(d.profile.init === "systemd" ? "useradd" : "adduser")}, ${code("nmcli")}, ${d.profile.init === "systemd" ? code("timedatectl") : ""}${d.profile.init === "systemd" ? ", " : ""}${code("hostname")}${d.profile.desktop === "none" ? "" : " or CUPS"}. They apply at once. Software and the rest of the system still change in the other root: ${code("recipe --system")}, or edits in ${code("/run/recab/other")} followed by ${code("recab boot-other")} and a reboot. Mutable installations have one root, changed in place: recab is installed, but its A/B commands and services do not run.`,
				},
				{
					type: "text",
					content: rich`${code("/etc/fstab")} stays each root's own file, because it names that root's partition. An edit on the running system is set aside at the next boot, and ${code("recab status")} says where it went. To add a mount, put the line into ${code("/run/recab/other/etc/fstab")} and start that root with ${code("recab boot-other")}.`,
				},
				{
					type: "text",
					content:
						d.profile.libc === "musl"
							? rich`A local certificate authority goes into ${code("/etc/ca-certificates/local")} as a ${code(".crt")} file in PEM form. It is a setting: it is added to the trust store at every boot, and ${code(`${admin(d)} update-ca-certificates`)} applies it at once. AcornOS 1.1 does not read this folder: there the file goes into ${code("/usr/local/share/ca-certificates")}, which is part of the root, so add it in the other root, as a system change.`
							: rich`A local certificate authority goes into ${code("/etc/pki/ca-trust/source/anchors")}. It is a setting: the certificates there are added to the trust store at every boot.`,
				},
				{
					type: "text",
					content: rich`If a setting stops both roots from working, each root has two more boot entries: "${d.osName} (root A, shipped settings)" (and the same for root B), and "${d.osName} (root A, safe graphics)" for a display that stays black otherwise (${code("nomodeset")}). The shipped-settings entry starts with the settings the root ships plus today's accounts and passwords. Repair or remove the file under ${code("/var/lib/recab/etc/upper")}, or run ${code("recab settings reset PATH")} (a path below ${code("/etc")}), and restart. Those entries are open to anyone at the boot menu; only disk encryption protects a computer from someone at the keyboard.`,
				},
				{
					type: "text",
					content: rich`If the settings cannot be mounted at boot, the boot continues locked: ${code("/etc")} is the root's own and read-only, so user accounts created and passwords changed since installation are missing at that boot. The stored settings are kept. Restart; if it stays locked, start the root's shipped-settings entry and repair ${code("/var/lib/recab/etc/upper")}.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Put one setting back to what the root ships, at the next boot",
					command: `${admin(d)} recab settings reset ssh/sshd_config`,
				},
			],
		},
		{
			title: "Software with Recipe",
			content: [
				{
					type: "text",
					content: rich`On A/B installations, root's Recipe package commands write system software into the other root, which is unlocked. The shipped recipes are a starting set, not a gate: if a program has no recipe, you or your agent write one — a short readable ${code("NAME.rhai")} — check it with ${code("recipe info")}, add its folder with ${code("recipe source add --path FOLDER")}, and install it like any other. The shipped set includes ${code("ripgrep")}, which provides ${code("rg")}. The booted root stays unchanged; run ${code("recab boot-other")} and reboot to start the root that holds the change. Mutable installations have one root, and Recipe changes it directly. The ${link("Recipe page", "/recipe")} introduces Recipe; ${link("How Recipe keeps a build contained", "/docs/how-recipe-keeps-a-build-contained")} says how builds are contained.`,
				},
				{
					type: "note",
					variant: "info",
					content: rich`These commands require an image built with the current Recipe runtime and the shipped recipes. The native Ginux launcher needs root for bootstrap, so use ${code(admin(d))} for installation. On older images or a development host, follow the ${link("Recipe README", "https://github.com/LevitateOS/recipe/blob/master/README.md")} to select the launcher and verified image.`,
				},
				{
					type: "command",
					language: "bash",
					description:
						"List recipes from your sources (shipped, added and your own) and inspect ripgrep",
					command: [`${admin(d)} recipe list`, `${admin(d)} recipe info ripgrep`],
				},
				{
					type: "command",
					language: "bash",
					description: "Install ripgrep into the other root and boot it (A is running)",
					command: [
						`${admin(d)} recipe --system install ripgrep`,
						`${admin(d)} recab boot-other`,
						`${admin(d)} reboot`,
						"# After the other root has started:",
						"rg --version",
					],
				},
				{
					type: "command",
					language: "bash",
					description:
						"Show active packages and update ripgrep to the version its selected recipe names",
					command: [`${admin(d)} recipe installed`, `${admin(d)} recipe update ripgrep`],
				},
				{
					type: "text",
					content: rich`${code("recipe update ripgrep")} runs the currently selected recipe and applies its pinned version to the other root after successful production. Run ${code("recab boot-other")} and reboot to start it. It does not fetch an unpinned upstream release or edit the recipe's version and checksum: Recipe never edits a recipe itself. When upstream has a newer version (${code("recipe updates --upstream")} tells you), update the recipe's version and checksum, then run ${code("recipe update")}. An administrator can also maintain a recipe of their own in ${code(RECIPE.recipes)}.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Remove ripgrep from the other root",
					command: `${admin(d)} recipe remove ripgrep`,
				},
				{
					type: "text",
					content: rich`Removal uses the installed receipt, so it works without the source recipe or a Ginux runtime. It removes only unchanged owned files, retaining other owners and refusing administrator edits. Run ${code("recab boot-other")} and reboot to start the root without it. ${code("recipe installed")} reports active and prepared receipts, whereas ${code("recipe list")} lists the recipes in your folder and the sources; absence means write or add a recipe, not unavailable.`,
				},
				{
					type: "text",
					content: rich`System software is in the booted root's ${code("/usr/lib/recipe/profile")}; login adds its commands and ordinary users' independent profiles to ${code("PATH")}. Root's immutable-system commands do not activate the shared ${code(RECIPE.profile)}. When using a custom ${code("--package-root DIR")}, add ${code("DIR/profile/bin")} to your shell's ${code("PATH")}.`,
				},
				{
					type: "text",
					content: rich`For system changes, name lookup checks ${code(RECIPE.recipes)} before the sources, among them the one the image ships at ${code(RECIPE.catalog)}. A same-named recipe in that folder overrides the shipped one. ${code("--recipes-path")} or ${code("RECIPE_PATH")} selects one collection explicitly. See the ${link("CLI Reference", "/docs/cli-reference")} and ${link("Recipe Format", "/docs/recipe-format")} for authoring and producer-only execution.`,
				},
			],
		},
		{
			title: "The Two Roots",
			content: [
				{
					type: "text",
					content: rich`An A/B installation has two roots, A and B. The booted root is locked. The other root is unlocked, and system changes are made there; settings in ${code("/etc")} are shared by both. Boot the other root and the roles swap. If a root does not finish starting, or a service fails that worked before, the next start goes back to the root you came from. Mutable installations have one root and no A/B: recab is installed, but its A/B commands and services do not run.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Show which root is booted and which is the other",
					command: `${admin(d)} recab status`,
				},
				{
					type: "command",
					language: "bash",
					description: "Copy the running root to the other one",
					command: `${admin(d)} recab copy`,
				},
				{
					type: "text",
					content: rich`Run ${code("recab copy")} whenever you like. It asks before it erases something only the other root has; ${code("recab merge")} keeps it. Until you copy, the root you came from holds the system from before your last change, and ${code("recab boot-other --older")} takes you back to it. See ${link("A/B Roots", "/docs/atomic-updates")}.`,
				},
			],
		},
		{
			title: "Disk Passphrase",
			content: [
				{
					type: "text",
					content: rich`This is for an encrypted install. With A/B roots, one command changes root A, root B and ${code("/var")} together.`,
				},
				{
					type: "command",
					language: "bash",
					description: "A/B: change the passphrase, or make a new recovery key",
					command: [`${admin(d)} recab passphrase`, `${admin(d)} recab passphrase --recovery-key`],
				},
				{
					type: "text",
					content: rich`With one root, change it with ${code("cryptsetup")}, on every partition that ${code("lsblk")} shows as ${code("crypto_LUKS")}. Slot 0 holds the passphrase and slot 1 the recovery key. Each command first asks for what is in that slot now, then for the new one twice. Use letters, digits, spaces and signs, which you can type at the boot prompt, and make a new recovery key long and random.`,
				},
				{
					type: "command",
					language: "bash",
					description: "One root: change the passphrase (slot 0) or the recovery key (slot 1)",
					command: [
						"lsblk -o NAME,FSTYPE,MOUNTPOINTS",
						`${admin(d)} cryptsetup luksChangeKey --key-slot 0 /dev/PARTITION`,
						`${admin(d)} cryptsetup luksChangeKey --key-slot 1 /dev/PARTITION`,
					],
				},
			],
		},
		{
			title: "A Copied Disk",
			content: [
				{
					type: "text",
					content: rich`Each installation gets an identity of its own. A copy of its disk, or of a virtual machine's image, has the same machine id, SSH host keys${d.osId === "emberos" ? ", web console certificate" : ""} and disk encryption keys as the original. On the copy, make new ones:`,
				},
				{
					type: "command",
					language: "bash",
					description: "On the copy: a new machine id and new SSH host keys",
					command: [
						`od -An -N16 -tx1 /dev/urandom | tr -d ' ' | ${admin(d)} tee /etc/machine-id`,
						`${admin(d)} rm -f /var/lib/dbus/machine-id`,
						`${admin(d)} rm -f /etc/ssh/ssh_host_*_key /etc/ssh/ssh_host_*_key.pub`,
						`${admin(d)} ssh-keygen -A`,
						...(d.osId === "emberos"
							? [`${admin(d)} rm -f /var/lib/recweb/server.crt /var/lib/recweb/server.key`]
							: []),
						`${admin(d)} reboot`,
					],
				},
				{
					type: "text",
					content: rich`On an encrypted disk, change the passphrase and the recovery key as above. That does not change the key that encrypts the data, nor the disk key an A/B install keeps. For a second computer with disk keys of its own, install it instead and bring your files over from a ${pageLink("backup")}.`,
				},
			],
		},
		{
			title: "Disk Usage",
			content: [
				{
					type: "text",
					content:
						d.profile.desktop === "none"
							? rich`There is no graphical disk analyzer on a headless system. From the shell, ${code("du -xhd1 /")} shows where the space went, folder by folder; add a path to look inside one.`
							: "Open Recdirstat and choose Browse to see folders and a map of their sizes. Select a folder to inspect it before deciding what to keep. The two systems page compares the running system with the other root.",
				},
			],
		},
		{
			title: "Next Steps",
			content: [
				{
					type: "list",
					items: [
						...(d.profile.desktop === "none"
							? [
									rich`Enable ${code("sshd")} (or use ${code("recweb")}) for remote administration, and put the machine on the network with ${code("nmcli")}`,
								]
							: [
									rich`For ${DESKTOP_NAME[d.profile.desktop]}, install from the desktop ISO: ${pageLink("installation", "From the Desktop ISO")}`,
								]),
						"Set up development tools and editors",
						rich`Review ${pageLink("troubleshooting")} if you encounter issues`,
					],
				},
			],
		},
	],
}));
