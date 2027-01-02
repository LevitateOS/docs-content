import { distroPage } from "../../types";
import { rich, code, link } from "../../rich-text";
import { admin, PAGE_TITLES, pageLink } from "../../pages";

export default distroPage((d) => {
	const desktop = d.profile.desktop !== "none";
	/** Where the backup disk is mounted: a desktop mounts it under /run/media itself, a headless system by hand. */
	const BACKUP = desktop ? "/run/media/$USER/BACKUP" : "/run/backup";
	const restoreNote = desktop
		? "a single file restored this way is safe inside a running desktop session. If you replaced settings (~/.config), log out and back in once so the desktop reads them."
		: "if you replaced settings (~/.config), start the program that reads them again.";
	return {
		title: PAGE_TITLES.backup,
		intro: rich`Your files live in your home folder. System updates keep them, but a failed disk, a reinstall, or a deleted file does not: keep encrypted copies on another disk with ${code("restic")}, the backup program the system ships.`,
		sections: [
			{
				title: "What Is Saved",
				content: [
					{
						type: "text",
						content: rich`A backup holds your home folder: ${desktop ? "documents, pictures, browser bookmarks, mail and settings" : "your documents, data and settings"}. It does not hold other people's homes, and it does not hold the computer's own settings (networks, printers, accounts): note those separately if you changed them. A backup on the same disk as your files protects against deleted or changed files, not against a failed disk or a reinstall: keep at least one copy on another disk.`,
					},
				],
			},
			{
				title: "Install the Backup Program",
				content: [
					{
						type: "command",
						language: "bash",
						description: "Install restic into the system",
						command: `${admin(d)} recipe --system install backup`,
					},
					{
						type: "text",
						content: rich`On an A/B installation this writes into the other root, like all system software: run ${code("recab boot-other")} and restart, and ${code("restic")} is there. On a mutable installation it is there at once. This works on 1.0 too: ${code("backup")} is a shipped recipe, installed without a release update. See ${pageLink("post-installation", "Software with Recipe")}.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Check the installed program",
						command: "restic version",
					},
				],
			},
			{
				title: "Back Up to a USB Disk",
				content: [
					...(desktop
						? []
						: [
								{
									type: "command" as const,
									language: "bash" as const,
									description:
										"Mount the backup disk (a headless system does not mount it for you)",
									command: [
										`${admin(d)} mkdir -p ${BACKUP}`,
										`${admin(d)} mount LABEL=BACKUP ${BACKUP}`,
									],
								},
								{
									type: "text" as const,
									content: rich`restic writes as your user, so make a folder on the mounted disk that you own: ${code(`${admin(d)} mkdir ${BACKUP}/home-backup && ${admin(d)} chown $USER ${BACKUP}/home-backup`)}. The disk needs a filesystem that keeps owners, such as ext4, and the label BACKUP.`,
								},
								{
									type: "text" as const,
									content: rich`A new disk has neither yet. Find it with ${code("lsblk -o NAME,SIZE,MODEL,LABEL,FSTYPE")}, then make the filesystem on its partition with ${code(`${admin(d)} mkfs.ext4 -L BACKUP /dev/sdX1`)}, with your partition's name in place of ${code("sdX1")}. This erases that partition: check the name twice.`,
								},
							]),
					{
						type: "command",
						language: "bash",
						description: "Create the backup place on the plugged-in disk and back up once",
						command: [
							`restic -r ${BACKUP}/home-backup init`,
							`restic -r ${BACKUP}/home-backup backup --exclude-caches --one-file-system --exclude "$HOME/.cache" "$HOME"`,
						],
					},
					{
						type: "note",
						variant: "warning",
						content: rich`The password you type at ${code("init")} is the key to every snapshot. Write it down or store it in a password manager. Without it nobody can read the backup back, and it is not stored anywhere else.`,
					},
					{
						type: "text",
						content: rich`The first backup copies everything and takes a while. Later backups copy only what changed. ${desktop ? "Eject the disk in the file manager before you unplug it" : `Before you unplug the disk, run ${admin(d)} umount ${BACKUP}`}, then keep it elsewhere. If a run is cut off and restic then says the repository is locked, make sure no other run is going and use ${code(`restic -r ${BACKUP}/home-backup unlock`)}. A full disk stops a backup: drop old snapshots as shown below.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Back up again and list the snapshots",
						command: [
							`restic -r ${BACKUP}/home-backup backup --exclude-caches --one-file-system --exclude "$HOME/.cache" "$HOME"`,
							`restic -r ${BACKUP}/home-backup snapshots`,
						],
					},
				],
			},
			{
				title: "Backups Without Typing the Password",
				content: [
					{
						type: "text",
						content: rich`A backup that runs by itself can read the password from a file that only you can read. Make the file, open it in an editor and put the password on its only line. Type it there, not into a command, which the shell keeps in its history. Keep your own copy of the password too: the file is lost with the disk.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Make the file, write the password into it, then use it",
						command: [
							"install -m 600 /dev/null ~/.restic-password",
							"vi ~/.restic-password",
							`restic -r ${BACKUP}/home-backup --password-file ~/.restic-password backup --exclude-caches --one-file-system --exclude "$HOME/.cache" "$HOME"`,
						],
					},
				],
			},
			{
				title: "Read Files Back",
				content: [
					{
						type: "command",
						language: "bash",
						description: "Restore the newest snapshot into Restored and check it",
						command: [
							`restic -r ${BACKUP}/home-backup restore latest --target "$HOME/Restored"`,
							`restic -r ${BACKUP}/home-backup check --read-data-subset=10%`,
						],
					},
					{
						type: "text",
						content: rich`${code("check")} alone looks only at the structure; ${code("--read-data-subset")} also reads that share of the stored data back. For one file, add ${code(`--include /home/alice/Documents/letter.odt`)} to the restore command. The files land under ${code("~/Restored")} with their folders, for example ${code("~/Restored/home/alice/Documents")}. Copy back what you need; ${restoreNote} Now and then drop old snapshots: ${code(`restic -r ${BACKUP}/home-backup forget --keep-daily 7 --keep-weekly 4 --keep-monthly 12 --prune`)}.`,
					},
				],
			},
			{
				title: "After a Reinstall",
				content: [
					{
						type: "text",
						content: rich`Install the system, create your user, install the backup program as above, and plug the disk in${desktop ? "" : ` and mount it (${admin(d)} mkdir -p ${BACKUP} && ${admin(d)} mount LABEL=BACKUP ${BACKUP})`}. restic asks for the password you set at ${code("init")}. List the snapshots to confirm the disk is readable, restore the newest one into ${code("~/Restored")}, and copy your files back. If the user name changed, the files are still under the old name inside ${code("~/Restored/home")}; copy them across.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Read an old disk back after a reinstall",
						command: [
							`restic -r ${BACKUP}/home-backup snapshots`,
							`restic -r ${BACKUP}/home-backup restore latest --target "$HOME/Restored"`,
						],
					},
					{
						type: "text",
						content: rich`Without any installed system at all, the same commands work from any Linux system with ${code("restic")}: point ${code("-r")} at the disk's backup folder.`,
					},
				],
			},
			{
				title: "On 1.0 Without the Backup Recipe",
				content: [
					{
						type: "text",
						content: rich`If your system does not have the ${code("backup")} recipe yet, your agent can write it for ${code("restic")} — it is a short, readable recipe — and you install it the same way. Until you do, ${code("rclone")} copies files instead. It keeps changed and deleted files aside, but it is not versioned and not encrypted; move to ${code("restic")} above when you can.`,
					},
					{
						type: "command",
						language: "bash",
						description: "Copy the home folder to a USB disk with rclone",
						command: [
							"recipe install rclone",
							`rclone sync ~ ${BACKUP}/home-$USER --backup-dir ${BACKUP}/old-$(date +%F) --exclude '.cache/**'`,
						],
					},
				],
			},
			{
				title: "Limits",
				content: [
					{
						type: "list",
						items: [
							rich`${desktop ? "Close the browser and the mail program before a backup when it matters. A database written during the run (open tabs, wallets) can be stored half-written" : "Stop services that write into your home folder before a backup when it matters. A database written during the run can be stored half-written"}; most programs repair or rebuild on start, but not all.`,
							rich`The backup holds files, not running programs: reinstall an app with Recipe, then bring its settings back from the backup.`,
							rich`Keep the password: there is no reset. A second password that opens the same backup can be added while you still know one (${code(`restic -r ${BACKUP}/home-backup key add`)}). The ${link("restic documentation", "https://restic.readthedocs.io/")} covers servers and cloud storage.`,
						],
					},
				],
			},
		],
	};
});
