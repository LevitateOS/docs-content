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
						rich`Install an agent with Recipe: ${code("recipe install claude-code")} (also ${code("codex")}, ${code("opencode")} and others).`,
						rich`Start it. It finds this computer's MCP server, ${code(d.osId === "levitateos" ? "levitate" : d.osId === "emberos" ? "ember" : "acorn")}, by itself.${d.osId === "emberos" ? " EmberOS 1.2 has been tested with this on an install with one root, not on an A/B one." : ""}`,
						rich`Allow it to change the system once: ${code("sudo recmcp allow change")}. It lasts 8 hours; ${code("sudo recmcp allow none")} takes it back.`,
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
							? rich`${d.osName} is headless: there is no desktop environment and no login screen. Log in at a text prompt on the console (or over the serial console), or enable ${code("sshd")} in the boot step's services page during installation to reach the machine over SSH. All configuration is text and command line, and the ${code("recweb")} web console (the ${code("web-console")} group, installed with the default set; its socket is enabled and the service starts on first connection to port 9090) administers the same Recipe and ${code("recab")}/${code("recupdate")} state from a browser. The firewall leaves port 9090 closed by default: open it only on a trusted network, for example with ${code("firewall-cmd --zone=trusted --add-port=9090/tcp --permanent && firewall-cmd --reload")}, or reach it through an SSH tunnel. Remove the group with Recipe if you do not want the console. Software still comes through Recipe with a receipt, so any of it can be removed or replaced later.`
							: `The desktop edition uses ${DESKTOP_NAME[d.profile.desktop]}. Open the applications menu with the icon at the bottom left. The desktop is software installed through Recipe, like the apps: Recipe lists it, and you can remove it or install a different desktop there. Removing the last desktop is allowed and leaves a text login. Recipe is the window for finding and managing software; Recab shows the two roots: the booted one, locked, and the other, unlocked; Recdirstat shows where disk space goes. The screenshots on the website show development previews with sample data.`,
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
					description: "Mutable installations: start a service now and at every boot",
					command: services(d).enable("SERVICE"),
				},
				{
					type: "text",
					content: rich`Enabling a service writes to ${code("/etc")}, which is writable on A/B installations too (see Settings below), so it works the same on both kinds of installation.`,
				},
			],
		},
		{
			title: "Settings",
			content: [
				{
					type: "note",
					variant: "warning",
					content: rich`On 1.0: an A/B install's ${code("/etc")} is read-only, so settings cannot be saved from the running system and the shared settings described below do not apply. To change one, run ${code("recab copy")} (the other root becomes a copy of the running system), edit the file under ${code("/run/recab/other/etc")}, run ${code("recab boot-other")}, and restart. Once that root finishes starting it is the default.`,
				},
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
							? rich`A local certificate authority goes into ${code("/usr/local/share/ca-certificates")}, which is part of the root: add it in the other root, as a system change.`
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
					content: rich`On A/B installations, root's Recipe package commands write system software into the other root, which is unlocked. The catalog starts with ${code("ripgrep")}, which provides ${code("rg")}. The booted root stays unchanged; run ${code("recab boot-other")} and reboot to start the root that holds the change. Mutable installations have one root, and Recipe changes it directly. The ${link("Recipe page", "/recipe")} introduces Recipe; ${link("How Recipe keeps a build contained", "/docs/how-recipe-keeps-a-build-contained")} says how builds are contained.`,
				},
				{
					type: "note",
					variant: "info",
					content: rich`These commands require an image built with the current Recipe runtime and catalog. The native Ginux launcher needs root for bootstrap, so use ${code(admin(d))} for installation. On older images or a development host, follow the ${link("Recipe README", "https://github.com/LevitateOS/recipe/blob/master/README.md")} to select the launcher and verified image.`,
				},
				{
					type: "command",
					language: "bash",
					description: "List available recipes and inspect ripgrep",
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
					description: "Show active packages and update ripgrep to the catalog's version",
					command: [`${admin(d)} recipe installed`, `${admin(d)} recipe update ripgrep`],
				},
				{
					type: "text",
					content: rich`${code("recipe update ripgrep")} runs the currently selected recipe and applies its pinned version to the other root after successful production. Run ${code("recab boot-other")} and reboot to start it. It does not fetch an unpinned upstream release or edit the recipe's version and checksum. An administrator can also maintain a recipe override in ${code(RECIPE.recipes)}.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Remove ripgrep from the other root",
					command: `${admin(d)} recipe remove ripgrep`,
				},
				{
					type: "text",
					content: rich`Removal uses the installed receipt, so it works without the source recipe or a Ginux runtime. It removes only unchanged owned files, retaining other owners and refusing administrator edits. Run ${code("recab boot-other")} and reboot to start the root without it. ${code("recipe installed")} reports active and prepared receipts, whereas ${code("recipe list")} lists available recipes.`,
				},
				{
					type: "text",
					content: rich`System software is in the booted root's ${code("/usr/lib/recipe/profile")}; login adds its commands and ordinary users' independent profiles to ${code("PATH")}. Root's immutable-system commands do not activate the shared ${code(RECIPE.profile)}. When using a custom ${code("--package-root DIR")}, add ${code("DIR/profile/bin")} to your shell's ${code("PATH")}.`,
				},
				{
					type: "text",
					content: rich`Name lookup checks the mutable catalog at ${code(RECIPE.recipes)} before the image's ${code(RECIPE.catalog)}. A same-named local recipe overrides the shipped one. ${code("--recipes-path")} or ${code("RECIPE_PATH")} selects one collection explicitly. See the ${link("CLI Reference", "/docs/cli-reference")} and ${link("Recipe Format", "/docs/recipe-format")} for authoring and producer-only execution.`,
				},
			],
		},
		{
			title: "The Two Roots",
			content: [
				{
					type: "text",
					content: rich`An A/B installation has two roots, A and B. The booted root is locked. The other root is unlocked, and system changes are made there; settings in ${code("/etc")} are shared by both. Boot the other root and the roles swap. If a root does not finish starting, the computer goes back to the previous root: by itself after a crash or after 30 minutes without finishing, or when you restart it from an error screen or a freeze. If a root finishes starting but a service fails that worked before, it is held back: it keeps running, but the next start goes back to the previous root, unless you run ${code("recab keep")}. On 1.0 a root that finishes starting becomes the default even when services failed. Mutable installations have one root and no A/B: recab is installed, but its A/B commands and services do not run.`,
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
					description: "Make the other root a copy of the booted root",
					command: `${admin(d)} recab copy`,
				},
				{
					type: "text",
					content: rich`${code("recab copy")} overwrites the other root. Use it before a change you make by hand, so the change starts from the running system. From 1.3 on, Recipe does this itself, and ${code("recab copy")} refuses when the other root has changes of its own: ${code("recab combine")} keeps them, ${code("recab copy --discard-changes")} drops them. After a change has started and become the default, the other root holds the previous system: you can go back to it with ${code("recab boot-other --older")} until the next copy: yours, ${code("recab update")}'s, or Recipe's before its next system change. Apps you install for yourself go into your own store and need no restart. See ${link("A/B Roots", "/docs/atomic-updates")} for how a change lands.`,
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
