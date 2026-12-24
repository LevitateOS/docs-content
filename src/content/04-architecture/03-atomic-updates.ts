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
					type: "note",
					variant: "warning",
					content: rich`On 1.0: an A/B install's ${code("/etc")} is read-only, so settings cannot be saved from the running system and the shared settings described on this page do not apply. To change one, run ${code("recab copy")} (the other root becomes a copy of the running system), edit the file under ${code("/run/recab/other/etc")}, run ${code("recab boot-other")}, and restart. Once that root finishes starting it is the default.`,
				},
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
			title: "How a Change Lands",
			content: [
				{
					type: "text",
					content: rich`This is for changes to the system and for software installed for everyone. An app you install for yourself (${code("recipe install")} without administrator rights) goes into your own store: it works at once, with no other root and no restart.`,
				},
				{
					type: "list",
					ordered: true,
					items: [
						rich`Run ${code("recab status")} to see which root is booted and which is the other.`,
						rich`If you make the change by hand and the other root still holds an older system, run ${code("recab copy")} first, so the change starts from the system you are running. It erases what the other root held. Right after installation it is not needed: B already is a copy of A.`,
						rich`Write the change into the other root. Recipe writes system software there (${code("recipe --system")}); other system changes are edits in ${code("/run/recab/other")}. The booted root is never written to. Settings in ${code("/etc")} do not take this path: they are changed in place and apply to both roots.`,
						rich`Run ${code("recab boot-other")} and reboot. The other root starts once. A root that lacks changes of the running one is older and is refused; ${code("recab boot-other --older")} starts it all the same.`,
						"If it finishes starting and nothing newly fails, it becomes the boot default and the roles are swapped: the root you came from is now the unlocked one, and it still holds the previous system.",
						rich`If it finishes starting but a service fails that worked before, it is held back: it keeps running, but the next start goes back to the previous root, unless you run ${code("recab keep")}. On 1.0 a root that finishes starting becomes the default even when services failed.`,
						"If it does not finish starting, the computer goes back to the root that last started: by itself after a crash, or when startup does not finish within 30 minutes. If it stops at an error screen or freezes, restart it, and the previous root starts.",
					],
				},
				{
					type: "text",
					content: rich`From 1.3 on, before a system change, when the other root is only behind the running one, Recipe has recab copy the running system over it first, so the change starts from the current system. ${code("recab copy-when days N")} waits N days instead, and ${code("recab copy-when before-change")} goes back. A change you drop with ${code("--discard-changes")} stays dropped: Recipe does not write it again.`,
				},
			],
		},
		{
			title: "After the Change: the Previous System",
			content: [
				{
					type: "text",
					content: rich`Say you changed root B, started it, and it is now the default. Root A still holds the previous system, as it was before the change. That is your way back: run ${code("recab boot-other --older")} and restart, and A becomes the default again. Before 1.3 there is no ${code("--older")}: run ${code("recab boot-other")}.`,
				},
				{
					type: "text",
					content: rich`A is not a permanent spare. ${code("recab copy")} makes A a copy of B. From 1.3 on, Recipe's next system change makes that copy first by itself, unless you set ${code("recab copy-when days N")}. Before 1.3 Recipe does not copy, so run ${code("recab copy")} yourself before the next change. The way back lasts until the copy:`,
				},
				{
					type: "list",
					items: [
						rich`${bold("At once")}: both roots hold the current system, and the change can no longer be undone by going back.`,
						rich`${bold("After B has settled")}: use it for a few days first, and keep the way back until then. From 1.3 on, ${code("recab copy-when days N")} copies N days after a good start.`,
						rich`${bold("Just before the next change")}: the way back stays as long as possible. From 1.3 on this is the default: Recipe and ${code("recab update")} make this copy themselves.`,
					],
				},
				{
					type: "text",
					content: rich`After the copy the previous system is gone. If you change A by hand without copying first, you build on the previous system, without the changes you made in B. From 1.3 on, ${code("recab copy")} refuses when the other root has changes of its own, made by Recipe or by hand. ${code("recab changes")} shows them for both roots, ${code("recab combine")} keeps them together with those of the booted root, and ${code("recab copy --discard-changes")} drops them. That is also how you throw away a change that went wrong before you started it.`,
				},
				{
					type: "text",
					content: rich`From 1.1 on, ${code("recab copy")}, ${code("recab update")} and Recipe's system changes refuse while the running root is not the default yet and the other root can be started: until then the other root is the one that starts if this one fails.`,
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
					content: rich`Updates use the same path. A release is signed and named ${code("1.0")}, ${code("1.1")} and so on. ${code("recab update")} downloads it, makes the other root a copy of the booted one, lets Recipe apply the release there and starts that root once. A daily check only shows a notice that a release exists; nothing is downloaded or installed until you ask. Mutable installations are updated by the Updater app instead, since they have no other root. Software you installed yourself keeps updating from the Recipe catalog. Whether each path has been tested, and the steps, are in ${link("Updating your system", "/docs/updating")}.`,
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
					content: rich`A root that finishes starting while a service fails that worked on the default root is held back (from 1.1 on). It stays running, nothing restarts, and the next start goes back to the default. ${code("recab status")} says "held back" and names the services. Run ${code("recab keep")} to make the running root the default anyway, for example when the service needs hardware this computer does not have. On 1.0 a root that finishes starting becomes the default even when services failed. There, run ${code("recab boot-other")} and restart to go back.`,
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
