import type { DocsContent } from "../../types";
import { rich, bold, code, link } from "../../rich-text";

export default {
	title: "A/B Roots",
	intro:
		"An AI with administrator rights will make a mistake one day, and you need a way to undo it. That's why an A/B installation has two root partitions, A and B. The booted root is locked. The other root is unlocked, and system changes are made there. Boot the other root and the roles swap. Only the root filesystem exists twice: your files and settings are shared.",
	sections: [
		{
			title: "Two Roots",
			content: [
				{
					type: "text",
					content: rich`Installation sets up root A and makes root B a copy of it. Both are bootable at first use, and A is the boot default.`,
				},
				{
					type: "list",
					items: [
						rich`${bold("Booted root")}: locked. It is mounted read-only and its block device is read-only.`,
						rich`${bold("Other root")}: unlocked. It is writable, mounted read-write at ${code("/run/recab/other")}.`,
						rich`${bold("Shared /var")}: a third, writable partition shared by both roots. The home folders are on it, with the apps people install for themselves.`,
						rich`${bold("Settings")}: ${code("/etc")} is writable. It is this computer's settings, one set shared by both roots, stored in ${code("/var/lib/recab/etc/upper")} and kept across every copy and update. ${code("/etc/fstab")} is the exception: it stays each root's own file.`,
						rich`${bold("EFI partition")}: the boot loader, one boot entry per root, and each root's kernel and initramfs.`,
					],
				},
				{
					type: "text",
					content:
						"Which root is locked follows only from which root booted. Boot B and B is locked and A is unlocked. Boot A and it reverses.",
				},
			],
		},
		{
			title: "Changing the System",
			content: [
				{
					type: "list",
					ordered: true,
					items: [
						rich`Change the other root. It is just open: with Recipe (${code("recipe --system")}), or by hand in ${code("/run/recab/other")}.`,
						rich`Run ${code("recab boot-other")} and restart. The other root starts.`,
						"If it works, it is now the root you use, and it is locked. The root you came from is now the open one.",
					],
				},
				{
					type: "text",
					content: rich`If it does not finish starting, or a service fails that worked before, the next start goes back to the root you came from. A crash, or 30 minutes without finishing, restarts the computer by itself; at an error screen or a freeze, restart it. To keep a root whose service failed, run ${code("recab keep")} in it.`,
				},
				{
					type: "text",
					content: rich`Apps you install for yourself, and settings in ${code("/etc")}, need none of this.`,
				},
			],
		},
		{
			title: "Copying to the Other Root",
			content: [
				{
					type: "text",
					content: rich`After a change the root you came from still holds the system from before it. That is your way back, until you copy.`,
				},
				{
					type: "text",
					content: rich`${code("recab copy")} makes the other root an exact copy of the running one. Run it whenever you like. When the other root has something of its own, it lists what would be lost and asks first; ${code("recab copy --yes")} doesn't ask, which is for your agent and for scripts. To keep those changes, run ${code("recab merge")}. When both roots changed the same thing differently, a merge lists each one with its ID and writes nothing. Run it again and say which one to keep, with ${code("--take A ID")} or ${code("--take B ID")}. With ${code("--dry-run")} both only show what they would do. ${code("recab copy --fresh")} makes the other root's filesystem anew, for one that is damaged.`,
				},
				{
					type: "text",
					content: rich`Starting a root that lacks changes of the running one gets you the older system, so ${code("recab boot-other")} warns you first and lists what is missing. ${code("recab boot-other --older")} starts it.`,
				},
				{
					type: "text",
					content: rich`${code("recab changes")} shows what each root has that the other lacks: what was installed with Recipe, and what was changed by hand.`,
				},
			],
		},
		{
			title: "Settings",
			content: [
				{
					type: "text",
					content: rich`Settings are changed in ${code("/etc")} as on any Linux system (passwords, accounts, the network, the time zone, the host name, printers). Each boot lays them over the settings the booted root ships. ${code("recab status")} says how they are this boot, and ${code("recab compare")} lists the settings that hide what the root ships.`,
				},
				{
					type: "text",
					content: rich`${code("/etc/fstab")} names the root's own partition, so it stays the root's file. An edit made on the running system is set aside at the next boot. To add a mount, put the line into ${code("/run/recab/other/etc/fstab")} and start that root with ${code("recab boot-other")}.`,
				},
				{
					type: "text",
					content: rich`Each root has a second boot entry, "(root A, shipped settings)" or "(root B, shipped settings)". It starts the root with the settings it ships plus today's accounts and passwords: the way back when a setting stops both roots from working. In that boot, repair or remove the file under ${code("/var/lib/recab/etc/upper")}, or run ${code("recab settings reset PATH")}, and restart. Anyone at the boot menu can pick that entry; only disk encryption protects a computer from someone at the keyboard.`,
				},
				{
					type: "text",
					content: rich`Before an update, ${code("recab update")} saves the settings. Going back to the previous root keeps the current settings; ${code("recab settings restore before-SERIAL")} brings back the ones saved before that update, at the next boot. Changes made since the update, such as a new password, are then undone.`,
				},
			],
		},
		{
			title: "Updating the System",
			content: [
				{
					type: "text",
					content: rich`Updates use the same path. A release is signed and named with three numbers, ${code("1.4.0")}, ${code("1.4.1")}, ${code("1.5.0")} and so on. ${code("recab update")} downloads it, copies the running root to the other one, lets Recipe apply the release there and starts that root once. A daily check only shows a notice that a release exists; nothing is downloaded or installed until you ask. Mutable installations have no other root: they are updated with ${code("recupdate apply")}, or with the Updater app on a desktop. A fix for one of the system's own programs comes as a signed update of that program, which Recipe installs without waiting for a release. Software you installed yourself keeps updating from the recipe it was installed from: update that recipe when upstream moves, and ${code("recipe update")} installs the version it names — Recipe never edits a recipe itself. Whether each path has been tested, and the steps, are in ${link("Updating your system", "/docs/updating")}.`,
				},
			],
		},
		{
			title: "The Boot Default",
			content: [
				{
					type: "text",
					content: rich`The boot default is the root that last finished starting with nothing newly failing. Starting the other root is a one-time pick, either from the boot menu or with ${code("recab boot-other")}. A root that does not finish starting leaves the default untouched. After a crash, or when startup does not finish within 30 minutes, the computer restarts into the default by itself; at an error screen or a freeze, restart it.`,
				},
				{
					type: "text",
					content: rich`A root that finishes starting while a service fails that worked on the default root is held back. It stays running, nothing restarts, and the next start goes back to the default. ${code("recab status")} says "held back" and names the services. Run ${code("recab keep")} to make the running root the default anyway, for example when the service needs hardware this computer does not have.`,
				},
			],
		},
		{
			title: "Mutable Mode (Optional)",
			content: [
				{
					type: "text",
					content: rich`Mutable mode is one root partition changed in place, chosen explicitly at install time with ${code("recpart --mode mutable")} and ${code("recsetup apply --boot mutable")}. It has no second root and no A/B. ${code("recab")} is installed, but its A/B commands and services do not run.`,
				},
			],
		},
		{
			title: "See Also",
			content: [
				{
					type: "text",
					content: rich`See ${link("recab", "/docs/recab")} for the commands.`,
				},
			],
		},
	],
} satisfies DocsContent;
