import type { DocsContent } from "../../types";
import { rich, bold, code, link } from "../../rich-text";
import { TOOL_HELP } from "../../tool-help";

export default {
	title: "recsetup",
	intro:
		"Configure and boot an extracted system: time zone, locale, keymap, hostname, accounts, systemd-boot, boot entries, machine id and services. It plans first, shows every command, then applies them.",
	sections: [
		{
			title: "A/B Installation Contract",
			content: [
				{
					type: "note",
					variant: "warning",
					content: rich`Installation finishes with root B as a copy of root A. After personalization, ${code("recab init")} copies root A to root B, writes its boot entries and makes A the boot default. Completion requires verification of both roots.`,
				},
			],
		},
		{
			title: "Overview",
			content: [
				{
					type: "text",
					content: rich`${code("recsetup")} does the install's configuration and boot steps against the system that ${link("recstrap", "/docs/recstrap")} extracted. ${code("system-setup")} runs it for the configuration step as a helper; the Boot step, which writes the boot files and entries, is typed in the install terminal.`,
				},
				{
					type: "list",
					items: [
						rich`${code("recsetup inspect")} describes the target and lists what can be chosen: time zones, locales, keymaps, shells, groups and services. On AcornOS the service list leaves out the start-up system's internal scripts that no runlevel starts; ${code("--service")} still takes their names.`,
						rich`${code("recsetup plan")} checks a request against the target and prints the exact commands, in order, without running anything.`,
						rich`${code("recsetup apply")} runs them in order and stops at the first that fails. Each step's result is recorded: done, failed or not run.`,
					],
				},
				{
					type: "text",
					content: rich`Every section of a request is optional. The setup step asks for the time zone, locale, keymap, hostname and accounts, and the boot step asks for ${code("--boot")}, the machine id and services. Add ${code("--json")} for machine-readable output (errors go to stderr).`,
				},
				{
					type: "text",
					content: rich`On the release medium, which carries the default software set, every plan starts with the software step: ${code("recipe --system --root <target> --recipes-path /usr/lib/recsetup/default-set/recipes install <the default set>")}, which installs each group recipe through Recipe, with a receipt, and then rebuilds the target's caches once. The medium carries the recipes and the list, not the packages: before that command the step runs ${code("recupdate fetch-parts")}, which downloads the release's category parts (the package files the recipes pin, one archive per category) over the network, checks them against the release's signed manifest and unpacks them into Recipe's package cache, so Recipe then installs from the cache. Without a network the step names the missing parts and their sizes, and ${code("--parts-from DIR")} reads them from a folder you downloaded earlier. It comes before the accounts and before the boot step (so on A/B both roots get it). Of the groups the software brings, only the desktop session's own are joined, by themselves; a group or a service that a request names must already be in the extracted system, or ${code("plan")} refuses it. A test medium has no default set and installs the base system alone.`,
				},
			],
		},
		{
			title: "Usage",
			content: [
				{
					type: "text",
					content: rich`Options as printed by ${code("recsetup --help")}; ${code("recsetup plan --help")} lists the request flags:`,
				},
				{
					type: "code",
					language: "text",
					content: TOOL_HELP.recsetup,
				},
			],
		},
		{
			title: "Examples",
			content: [
				{
					type: "command",
					language: "bash",
					description: "See what the target offers",
					command: "recsetup inspect --root /mnt",
				},
				{
					type: "command",
					language: "bash",
					description: "Preview the configuration (changes nothing)",
					command:
						"recsetup plan --root /mnt --timezone Europe/Amsterdam --locale en_US.UTF-8 --formats nl_NL.UTF-8 --keymap us --hostname mypc --root-password --user yourname",
				},
				{
					type: "command",
					language: "bash",
					description: "Apply it; the passwords come from stdin, one name:password line each",
					command: `read -rs -p "root password: " RP; echo; read -rs -p "yourname password: " UP; echo
printf 'root:%s\\nyourname:%s\\n' "$RP" "$UP" | recsetup apply --root /mnt --timezone Europe/Amsterdam --locale en_US.UTF-8 --formats nl_NL.UTF-8 --keymap us --hostname mypc --root-password --user yourname --passwords-stdin`,
				},
				{
					type: "command",
					language: "bash",
					description:
						"Install systemd-boot and the A/B boot layout (use the root devices recpart reported)",
					command:
						"recsetup apply --root /mnt --boot ab --slot-a ROOT_A_PARTITION --slot-b ROOT_B_PARTITION --machine-id",
				},
				{
					type: "command",
					language: "bash",
					description: "Mutable layout: one boot entry for the root partition",
					command:
						"recsetup apply --root /mnt --boot mutable --root-device ROOT_PARTITION --machine-id",
				},
			],
		},
		{
			title: "Request File",
			content: [
				{
					type: "text",
					content: rich`A front end passes the same choices as JSON with ${code("--request setup.json")}; flags override or add to it. Unknown fields are refused. Users default to ${code("admin: true")} (member of wheel) and ${code("password: true")}.`,
				},
				{
					type: "code",
					language: "text",
					content: `{
  "timezone": "Europe/Amsterdam",
  "locale": "en_US.UTF-8",
  "formats": "nl_NL.UTF-8",
  "keymap": "us",
  "hostname": "mypc",
  "root_password": true,
  "users": [{ "name": "yourname", "groups": ["audio"], "shell": "/bin/bash" }],
  "boot": { "mode": "ab", "slot_a": "ROOT_A_PARTITION", "slot_b": "ROOT_B_PARTITION", "options": "console=ttyS0,115200n8 console=tty0" },
  "machine_id": true,
  "services": ["sshd"]
}`,
				},
				{
					type: "text",
					content: rich`${code("boot.kernel")} defaults to the live media's ${code("/run/live-media/boot/vmlinuz")}. ${code("boot.initrd")} defaults to ${code("/run/live-media/boot/initramfs-installed.img")}, the installed-system initramfs for every system. Immutable A/B boot requires that initramfs; ${code("--no-initrd")} is not supported for A/B. The live medium's ${code("initramfs.img")} is refused (E030), because it finds the live medium and ignores ${code("root=")}.`,
				},
			],
		},
		{
			title: "Passwords",
			content: [
				{
					type: "text",
					content: rich`Passwords never go on the command line. ${code("apply --passwords-stdin")} reads one ${code("name:password")} line for root (with ${code("--root-password")}) and for each user whose password is set, and hands them to ${code("chpasswd")} in the target. Apply checks the lines before it changes anything: a missing, extra, repeated or empty password stops it with ${code("E032")}.`,
				},
			],
		},
		{
			title: "How It Decides",
			content: [
				{
					type: "text",
					content: rich`${code("recsetup")} reads the target, not the live system: what the system is (package backend, init system, libc, privilege tool, desktop, kernel line) comes from the distro profile, the ${code("REC_*")} fields in its ${code("/etc/os-release")}. ${code("inspect --json")} reports what it found. The machine settings (time zone, locale, formats, keymap, hostname, users, machine id and services) are applied by the target's own setup program, ${code("/usr/libexec/recipe-system-setup")}, which the system recipe installs; recsetup checks each choice and runs it through ${code("recchroot")}. The bootloader and boot entries are recsetup's and ${code("recab")}'s. On AcornOS (musl), ${code("--locale")} and ${code("--formats")} also take any other ${code("ll_CC.UTF-8")} name, such as ${code("pl_PL.UTF-8")}, with a warning: musl has no locale data for it, so programs translate their own messages and dates and numbers use the C form.`,
				},
				{
					type: "table",
					headers: ["Step", "systemd (LevitateOS, EmberOS)", "OpenRC (AcornOS)"],
					rows: [
						["Time zone", "/etc/localtime link into /usr/share/zoneinfo", "Same"],
						[
							"Locale",
							"LANG in /etc/locale.conf (systemd reads it itself)",
							"LANG in /etc/locale.conf (exported by /etc/profile.d/locale.sh)",
						],
						[
							"Formats",
							"LC_TIME, LC_NUMERIC, LC_MONETARY and five more in /etc/locale.conf",
							"Same",
						],
						[
							"Keymap",
							"KEYMAP in /etc/vconsole.conf",
							"keymap in /etc/conf.d/loadkeys and rc-update add loadkeys boot",
						],
						["Hostname", "/etc/hostname and /etc/hosts", "Same"],
						[
							"Users",
							"useradd -m -s SHELL -G wheel,…",
							"adduser -D -s SHELL, then addgroup for each group",
						],
						[
							"Admin",
							"wheel; the sudo rule in /etc/sudoers.d/10-wheel ships with the system",
							"wheel; /etc/doas.conf ships for people, and /etc/sudoers + /etc/sudoers.d/agent-mark for AI marks (sudo-rs)",
						],
						["Passwords", "chpasswd in the target", "Same (busybox chpasswd)"],
						[
							"Bootloader",
							"bootctl install --esp-path=/boot --no-variables",
							"copy systemd-boot's EFI binary to EFI/BOOT and EFI/systemd",
						],
						["A/B entries", "recab init with both roots and the initramfs", "Same"],
						[
							"Mutable entry",
							"kernel and initramfs on the ESP, one entry with root=PARTUUID",
							"Same",
						],
						[
							"Machine id",
							"systemd-machine-id-setup",
							"a random /etc/machine-id, unless one exists",
						],
						["Services", "systemctl enable (offline)", "rc-update add … default"],
					],
				},
				{
					type: "text",
					content: rich`A choice the target cannot provide is refused before anything runs (${code("E031")}). Paths are resolved inside the root, so a symlink in the target never leads to the live system's files.`,
				},
				{
					type: "note",
					variant: "info",
					content: rich`Users that already exist are left as they are (with a warning), so applying the same request again is safe. The clock (${code("hwclock")}), the network configuration, unmounting and the reboot stay manual.`,
				},
				{
					type: "text",
					content: rich`${bold("Root B.")} On A/B, ${code("plan")} and ${code("apply")} refuse a root B that is not the empty partition ${code("recpart")} made: it must be on root A's disk, with the Linux partition type, and exactly root A's size. The refusal says what the partition is and holds and names the partitions that would do; ${code("--slot-b-erase PARTUUID")}, with that partition's exact PARTUUID, erases it anyway. ${code("plan --json")} reports the check as ${code("boot_check")}, and ${code("apply")} runs it again before the boot step.`,
				},
				{
					type: "text",
					content: rich`${bold("The EFI partition.")} The boot step needs the EFI system partition mounted at the target's ${code("/boot")}: a separate mount point, vfat, with the partition type of an EFI system partition. ${code("plan")} refuses anything else (${code("E011")} when ${code("/boot")} is not a mount point, ${code("E037")} otherwise) and says what is there. ${code("--esp-type-any")} accepts a vfat partition of another type, for firmware that starts from a plain FAT partition. ${code("--take-fallback")} lets ${code("recab init")} move another system's ${code("EFI/BOOT/BOOTX64.EFI")} aside (renamed, not deleted) and put this system's loader there. Both flags are passed on to ${code("recab init")}.`,
				},
				{
					type: "text",
					content: rich`${bold("An interrupted apply.")} The request being applied and the steps it finished are kept in the target's ${code("/var/lib/recsetup/apply.json")}. A new request is weighed against it, first rule that matches: the same request resumes (also after ${code("recab init")} saved its record); a different one, or ${code("--restart")}, is refused once ${code("recab init")} ran; with nothing kept, or a finished request, it starts; a boot request over an unfinished configuration is refused unless ${code("--boot-unfinished")}; a request that leaves what the earlier one did (autologin, a root password, a user it drops or changes) is refused, listing the command that undoes each, unless ${code("--keep-earlier")}; otherwise it replaces the earlier one, skipping the steps that are the same (${code("--restart")} runs them all). The passwords step always runs.`,
				},
			],
		},
		{
			title: "Error Codes",
			content: [
				{
					type: "text",
					content: rich`Every failure prints a code and a ${bold("fix")}; the number is also the exit status. recsetup shares the error table of recstrap, recchroot and recfstab (${code("tools/recstrap/src/error.rs")}). Its own codes:`,
				},
				{
					type: "table",
					headers: ["Code", "Meaning"],
					rows: [
						[
							"E029",
							"The target's /etc/os-release is missing or has no distro profile (the REC_* fields)",
						],
						[
							"E030",
							"The request is invalid: a bad hostname or user name, a missing root device, unknown JSON fields",
						],
						[
							"E031",
							"The target cannot provide a choice: a time zone, locale, keymap, shell, group, service or tool it lacks",
						],
						[
							"E032",
							"The passwords on stdin do not match the plan, or --passwords-stdin is missing",
						],
						[
							"E033",
							"A boot file is missing: the kernel, the initramfs, /boot, or systemd-boot itself",
						],
						[
							"E034",
							"A path in the target is unsafe: a symlink loop, or a directory where a file goes",
						],
						[
							"E037",
							"The target's /boot is not an EFI system partition: not vfat, or not the EFI partition type (--esp-type-any accepts a vfat of another type)",
						],
					],
					monospaceCol: 0,
				},
				{
					type: "text",
					content: rich`It also uses shared ones: ${code("E008")} (apply needs root), ${code("E010")} (a protected path such as ${code("/")} as the root), ${code("E011")} (the root, or the target's ${code("/boot")}, is not a mount point), ${code("E023")} (a step's command failed; its output is in the result), and ${code("E027")} (no PARTUUID for the mutable root).`,
				},
			],
		},
		{
			title: "See Also",
			content: [
				{
					type: "list",
					items: [
						rich`${link("Configuration", "/docs/installation-config")} - Steps 10-14 by hand`,
						rich`${link("Bootloader & Finish", "/docs/installation-boot")} - Steps 15-18 by hand`,
						rich`${link("recpart", "/docs/recpart")} - Partitions, and the root devices for ${code("--boot ab")}`,
						rich`${link("recab", "/docs/recab")} - The two A/B roots`,
					],
				},
			],
		},
	],
} satisfies DocsContent;
