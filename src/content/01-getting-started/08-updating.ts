import { distroPage } from "../../types";
import { rich, code, link } from "../../rich-text";
import { admin, PAGE_TITLES, pageLink, UPDATE_STATUS } from "../../pages";

export default distroPage((d) => {
	const root = admin(d);
	return {
		title: PAGE_TITLES.updating,
		intro: `How ${d.osName} tells you about a new release, and how you or your AI install it and go back if it's wrong.`,
		sections: [
			{
				title: "Status",
				content: [
					{
						type: "note",
						variant: "warning",
						content: UPDATE_STATUS[d.osId],
					},
					{
						type: "text",
						content: rich`The next releases are coming. This page says how to move to them. What the automated tests have proved for each release is in its release notes, under "What was tested"; the ${link("download page", "/download/")} links to them.`,
					},
				],
			},
			{
				title: "How You Learn About a Release",
				content: [
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`Once a day the system asks GitHub whether a newer release exists, and a notice is left in the system log and the console banner when one does. The check never downloads or installs anything. It sends no usage data; the ${link("privacy page", "/privacy/#connections")} says what it sends and ${link("how to turn it off", "/privacy/#release-check-off")}.`
								: rich`Once a day the system asks GitHub whether a newer release exists, and the desktop shows a notice when one does. The check never downloads or installs anything. It sends no usage data; the ${link("privacy page", "/privacy/#connections")} says what it sends and ${link("how to turn it off", "/privacy/#release-check-off")}.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Ask now whether a newer release exists",
						command: "recupdate check",
					},
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`To stop the daily check, put ${code("check = off")} in ${code("/etc/recupdate.conf")}. The release check then makes no request. ${code("recupdate check")} still asks whenever you run it. A release update keeps this file.`
								: rich`To stop the daily check, put ${code("check = off")} in ${code("/etc/recupdate.conf")} (LevitateOS 1.1 and AcornOS 1.1, and later releases). The release check then makes no request. After its next run, if a report exists from an earlier check, the Updater and Recab apps say "Automatic checks are off", and on a fresh system with no report they say nothing has checked yet. ${code("recupdate check")} still asks whenever you run it. On LevitateOS 1.0 and AcornOS 1.0, whose ${code("recupdate")} does not read that file, the ${link("privacy page", "/privacy/#release-check-off")} gives the commands for each install. A release update keeps this file.`,
					},
				],
			},
			{
				title: "A/B Installations",
				content: [
					{
						type: "note",
						variant: "warning",
						content: rich`On 1.0: an A/B install's ${code("/etc")} is read-only, so the shared settings and the saved-settings restore described on this page do not apply. To change a setting, run ${code("recab copy")} (the other root becomes a copy of the running system), edit the file under ${code("/run/recab/other/etc")}, run ${code("recab boot-other")}, and restart. Once that root finishes starting it is the default.`,
					},
					{
						type: "text",
						content: rich`${code("recab update")} downloads the release and checks its signature, makes the other root a copy of the booted root, applies the release there and starts that root once at the next boot. The root you are running is not changed.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Update the other root and start it",
						command: [`${root} recab update`, `${root} reboot`],
					},
					{
						type: "text",
						content: rich`The updated root becomes the boot default once it finishes starting and nothing newly fails. If it finishes starting but a service fails that worked before the update, it is held back: it keeps running, but the next start goes back to the previous root, unless you run ${code("recab keep")}. On 1.0 it becomes the default even when services failed. If it does not finish starting, the computer goes back to the root that last started: by itself after a crash, or when startup does not finish within 30 minutes. If it stops at an error screen or freezes, restart it, and the previous root starts.`,
					},
					{
						type: "text",
						content: rich`To go back after an update that did start: until you run ${code("recab copy")} or another update, or change system software with Recipe, the other root is still the previous system. From 1.3 on, Recipe copies the running system over it before its next system change, and after that copy the previous system is gone. Pick it once with ${code("recab boot-other --older")} (before 1.3: ${code("recab boot-other")}) and restart; when it finishes starting it becomes the default again. It starts with your current settings. To also bring back the settings saved before the update, run ${code("recab settings restore before-SERIAL")} (${code("recab status")} names the saved ones); changes made since the update, such as a new password, are then undone.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Go back to the previous root",
						command: [`${root} recab status`, `${root} recab boot-other --older`, `${root} reboot`],
					},
					{
						type: "text",
						content: rich`Your settings in ${code("/etc")} are kept across the update and shared by both roots. A file you changed keeps hiding the release's version of it; ${code("recab update")} lists such files, and ${code("recab settings reset PATH")} goes back to the release's version at the next boot.`,
					},
				],
			},
			{
				title: "Mutable Installations",
				content: [
					{
						type: "text",
						content:
							d.profile.desktop === "none"
								? rich`A mutable installation has one root, and the update changes it in place. Run ${code("recupdate apply")} as root (or from the ${code("recweb")} console, where installed).`
								: rich`A mutable installation has one root, and the update changes it in place. Run ${code("recupdate apply")} as root, or use the Updater app on the desktop. The Updater has not been tested yet.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Install the newest release",
						command: [`${root} recupdate apply`, `${root} reboot`],
					},
					{
						type: "text",
						content: rich`If the update is interrupted (power loss, a closed terminal), run ${code("recupdate apply")} again: it finishes the update it started. ${code("recupdate check")} says when an update was interrupted.`,
					},
					{
						type: "text",
						content:
							"There is no full rollback on a mutable installation. The previous kernel stays in the boot menu with its modules: if the new kernel does not start, pick it there. The rest of the system stays at the new release. Back up what matters, or use an A/B installation.",
					},
				],
			},
			...(d.osId === "emberos"
				? [
						{
							title: "Boot Options",
							content: [
								{
									type: "text" as const,
									content: rich`An update keeps the boot options the system had. A fresh EmberOS 1.2 install starts with ${code("audit=1")} and ${code("lockdown=integrity")}. To get the same on a system you updated, add both to the ${code("options")} line of every ${code(".conf")} file in ${code("/boot/loader/entries/")}, then restart. An A/B install has several of these files for each root.`,
								},
							],
						},
					]
				: []),
			{
				title: "Software You Installed",
				content: [
					{
						type: "text",
						content: rich`A release update changes the system. Software you installed with Recipe is updated separately, from the Recipe catalog. On an A/B installation, root's ${code("recipe update")} writes the new version into the other root: it takes effect after ${code("recab boot-other")} and a restart. On a mutable installation it changes the system in place. See ${pageLink("post-installation", "Software with Recipe")}.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Update an installed recipe to the catalog's version",
						command: `${root} recipe update NAME`,
					},
				],
			},
		],
	};
});
