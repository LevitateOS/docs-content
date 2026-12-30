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
						rich`The other root is unlocked: writable, mounted read-write at ${code("/run/recab/other")}. It is just open: Recipe writes system software there, and you can change anything in it by hand.`,
						rich`Boot the other root and the roles swap. Nothing else decides which is which.`,
						rich`If the root you boot does not finish starting, or a service fails that worked before, the next start goes back to the root you came from. A crash, or 30 minutes without finishing, restarts the computer by itself; at an error screen or a freeze, restart it. To keep a root whose service failed, run ${code("recab keep")} in it.`,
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
recab changes         # what each root has that the other lacks
recab copy            # make the other root an exact copy of the running one; asks before it erases something
recab copy --yes      # the same without asking, for an agent or a script
recab merge           # copy the running root to the other one and keep the changes made there
recab boot-other      # start the other root at the next boot
recab boot-other --older  # the same, when it lacks changes of the running root
recab boot-other --cancel
recab keep            # keep the running root, although a service failed
recab update          # download a release and apply it to the other root
recab settings reset ssh/sshd_config   # at the next boot, back to what the root ships
recab settings restore before-3        # at the next boot, the settings from before update 3`,
				},
				{
					type: "text",
					content: rich`Change the other root, with Recipe or by hand in ${code("/run/recab/other")}, run ${code("recab boot-other")} and restart. If it works, it is the root you use from then on. Software you install for yourself goes into your own store and needs none of this. Whether ${code("recab update")} has been tested is in ${link("Updating your system", "/docs/updating")}.`,
				},
				{
					type: "text",
					content: rich`Settings are changed in ${code("/etc")} as on any system and apply to both roots; ${code("recab status")} says how they are this boot. ${code("/etc/fstab")} stays each root's own file: an edit on the running system is set aside at the next boot, so mount lines go into ${code("/run/recab/other/etc/fstab")}, followed by ${code("recab boot-other")}. Each root has a second boot entry, "(root A, shipped settings)", that starts it with the settings it ships plus today's accounts: the way back when a setting stops both roots from working. Only disk encryption protects a computer from someone at that boot menu.`,
				},
				{
					type: "text",
					content: rich`${code("recab copy")} makes the other root an exact copy of the running one. Run it whenever you like. When the other root has something of its own, it lists what would be lost and asks first; ${code("recab copy --yes")} doesn't ask, which is for your agent and for scripts. To keep those changes, run ${code("recab merge")}. When both roots changed the same thing differently, a merge lists each one with its ID and writes nothing. Run it again and say which one to keep, with ${code("--take A ID")} or ${code("--take B ID")}. With ${code("--dry-run")} both only show what they would do. ${code("recab copy --fresh")} makes the other root's filesystem anew, for one that is damaged.`,
				},
				{
					type: "text",
					content: rich`Until you copy, the root you came from holds the system from before your change: ${code("recab boot-other --older")} and a restart take you back. That is the one time recab warns you: when the other root lacks changes of the running one.`,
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
