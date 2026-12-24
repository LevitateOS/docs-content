import type { DocsContent } from "../../types";
import { rich, code, link } from "../../rich-text";
import { TOOL_HELP } from "../../tool-help";

export default {
	title: "recab",
	intro:
		"recab is there because an AI agent may be running your computer as root. Its mistakes must be undoable. An A/B installation has two root partitions, A and B. The booted root is locked. The other root is unlocked, and system changes are made there, so a mistake leaves you a working root to go back to.",
	sections: [
		{
			title: "The Two Roots",
			content: [
				{
					type: "list",
					items: [
						rich`The booted root is locked: read-only, with its block device read-only. Its ${code("/etc")} is writable: the computer's settings, one set shared by both roots and kept across every copy and update (${code("/var/lib/recab/etc/upper")}).`,
						rich`The other root is unlocked: writable, mounted read-write at ${code("/run/recab/other")}. System changes are made there. Recipe writes system software into it.`,
						rich`Boot the other root and the roles swap. Nothing else decides which is which.`,
						rich`The boot default is the root that last finished starting. A root that does not finish starting is not booted again by default: the machine starts the previous root again. If one finishes starting but a service fails that worked before, it is held back: it keeps running, but the next start goes back to the previous root, unless you run ${code("recab keep")}. On 1.0 a root that finishes starting becomes the default even when services failed.`,
						rich`After a change has started and become the default, the other root holds the previous system: the way back with ${code("recab boot-other --older")}, until the next copy.`,
					],
				},
				{
					type: "text",
					content: rich`A mutable (single-root) installation has no A/B. ${code("recab")} is installed there, but its A/B commands and services do not run.`,
				},
			],
		},
		{
			title: "Using It",
			content: [
				{
					type: "code",
					language: "bash",
					content: `recab status          # which root is booted, the other one, what boots next
recab changes         # what each root has that the other lacks (1.3 and later)
recab copy            # make the other root a copy of the booted root
recab combine         # the same, and keep what only the other root has (1.3 and later)
recab copy-when days 7  # copy a root that is behind after 7 days, not before a change (1.3 and later)
recab boot-other      # start the other root at the next boot, once
recab boot-other --older  # the same, when the other root is the older one (1.3 and later)
recab boot-other --cancel
recab keep            # make the booted root the boot default now (1.1 and later)
recab update          # download a release and apply it to the other root
recab settings reset ssh/sshd_config   # at the next boot, back to what the root ships
recab settings restore before-3        # at the next boot, the settings from before update 3`,
				},
				{
					type: "text",
					content: rich`To change the system (software, not settings), write into ${code("/run/recab/other")} (Recipe does this; before a change by hand, run ${code("recab copy")} if the other root still holds an older system), then run ${code("recab boot-other")} and reboot. If the other root finishes starting and nothing newly fails, it becomes the boot default and the root you came from is now the unlocked one. If it does not finish starting, the computer goes back to the previous root: by itself after a crash or after 30 minutes without finishing, or when you restart it from an error screen or a freeze. Software you install for yourself goes into your own store and needs none of this. Whether ${code("recab update")} has been tested is in ${link("Updating your system", "/docs/updating")}.`,
				},
				{
					type: "text",
					content: rich`Settings are changed in ${code("/etc")} as on any system and apply to both roots; ${code("recab status")} says how they are this boot. ${code("/etc/fstab")} stays each root's own file: an edit on the running system is set aside at the next boot, so mount lines go into ${code("/run/recab/other/etc/fstab")}, followed by ${code("recab boot-other")}. Each root has a second boot entry, "(root A, shipped settings)", that starts it with the settings it ships plus today's accounts: the way back when a setting stops both roots from working. Only disk encryption protects a computer from someone at that boot menu.`,
				},
				{
					type: "text",
					content: rich`The root you came from now holds the previous system. From 1.3 on, when it is only behind, Recipe has recab copy the running system over it before its next system change. ${code("recab copy-when days N")} copies N days after a good start instead. You can also run ${code("recab copy")} at once. Until the copy, ${code("recab boot-other --older")} and a restart take you back; after the copy the previous system is gone. ${code("recab update")} makes the same copy before it installs a release.`,
				},
				{
					type: "text",
					content: rich`${code("recab copy")} overwrites the other root with a copy of the booted root, boot files included. When the other root cannot be mounted or copied into, its filesystem is created anew. It refuses when the other root has changes of its own, made by Recipe or by hand: ${code("recab combine")} keeps them, ${code("recab copy --discard-changes")} drops them, which is how you throw away a change you have not started. ${code("recab combine")} needs you to pick a side (${code("--take A|B ID")}) for what both roots changed differently; ${code("recab combine --dry-run")} shows the plan.`,
				},
				{
					type: "text",
					content: rich`${code("recab compare")} shows how the two roots differ. ${code("recab health")} shows how startup ended.`,
				},
			],
		},
		{
			title: "Current CLI",
			content: [
				{
					type: "text",
					content: rich`Commands and options come from ${code("recab --help")}:`,
				},
				{
					type: "code",
					language: "text",
					content: TOOL_HELP.recab,
				},
			],
		},
		{
			title: "See Also",
			content: [
				{
					type: "list",
					items: [
						rich`${link("recpart", "/docs/recpart")} - Installation disk layout`,
						rich`${link("A/B Roots", "/docs/atomic-updates")} - The two roots and how a system change lands`,
					],
				},
			],
		},
	],
} satisfies DocsContent;
