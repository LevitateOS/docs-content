import { distroPage } from "../../types";
import { rich, bold, code, link } from "../../rich-text";
import {
	commands,
	EXAMPLE_DISK,
	guideStep,
	guideSteps,
	guideTitle,
	UEFI_VARS,
} from "../../install";
import { AB_LAYOUT, network, pageLink } from "../../pages";

const SLUG = "installation-disk";
const disk = EXAMPLE_DISK.disk;
const target = EXAMPLE_DISK.target;
/** The example disk's partitions: EFI, root A, root B, state. */
const part = (n: number) => `${disk}p${n}`;

export default distroPage((d) => ({
	title: guideTitle(SLUG),
	intro: rich`Installation ${guideSteps(SLUG)}: Boot the live environment and prepare your disk. See ${pageLink("installation")} for an overview.`,
	sections: [
		{
			title: guideStep(SLUG, "Boot the Live Environment"),
			content: [
				{
					type: "text",
					content: rich`Boot from the ${d.osName} ISO (see ${pageLink("getting-started")}). The install screen is a root terminal on the left and this guide on the right. Type the commands in the terminal; Ctrl-] switches between the panes. For each part of the install you choose one way: a helper app, or the commands by hand.`,
				},
				{
					type: "note",
					variant: "info",
					content: rich`${bold("Secure Boot:")} ${d.osName}'s boot files are unsigned. If your system won't boot the ISO, disable Secure Boot in your UEFI firmware settings.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Verify you booted in UEFI mode",
					command: commands.uefiCheck(),
				},
				{
					type: "text",
					content: rich`If ${code(UEFI_VARS)} doesn't exist, you booted in legacy BIOS mode. ${d.osName} requires UEFI. Reboot and select UEFI boot in your firmware settings. If your computer only offers 'Legacy' or 'CSM' boot, ${d.osName} cannot start on it.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Set keyboard layout (optional, default is US)",
					command: commands.liveKeymap(d, "us"),
				},
			],
		},
		{
			title: "Network Connection",
			content: [
				{
					type: "text",
					content: `The software step downloads the release's parts during the installation, so the live session needs a network, unless you downloaded the parts beforehand. ${network(d).wired}`,
				},
				{
					type: "command",
					language: "bash",
					description: "List wireless interfaces",
					command: network(d).listWifi,
				},
				{
					type: "command",
					language: "bash",
					description: "Connect (replace YOUR_NETWORK, then type its passphrase)",
					command: network(d).connectWifi,
				},
				{ type: "text", content: network(d).firmware },
			],
		},
		{
			title: guideStep(SLUG, "Identify Target Disk"),
			content: [
				{
					type: "note",
					variant: "info",
					content: rich`${bold("Option 1, the helper app:")} ${code("disk-plan")} lists the disks, lets you choose A/B or mutable and erase the whole disk or edit its partitions (for example to keep Windows), shows the plan and every command, runs recpart's safety checks, and partitions, formats and mounts the disk once you confirm. When it says the disk is ready, go straight to ${pageLink("installation-base")}. ${bold("Option 2, by hand:")} skip ${code("disk-plan")} and use the commands below, which do the same with ${code("recpart")} directly.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Plan, check and apply the disk layout interactively",
					command: commands.diskPlan(),
				},
				{
					type: "note",
					variant: "warning",
					content: rich`${bold("Skip this - only if doing it by hand.")} If ${code("disk-plan")} partitioned and mounted the disk, go to ${pageLink("installation-base")}.`,
				},
				{
					type: "command",
					language: "bash",
					description: "By hand: list candidate disks",
					command: "recpart list-disks",
					output: `recpart candidate disks
  ${disk}
    size: 2000398934016 bytes (logical 512 / physical 512)
    model: Samsung SSD 990 PRO 2TB | transport: nvme | read-only: no`,
				},
				{
					type: "command",
					language: "bash",
					description:
						"Show what is on a disk now: partitions, filesystems, used space, mounts and free gaps",
					command: `recpart inspect --disk ${disk}`,
				},
				{
					type: "text",
					content: rich`This guide uses ${code(disk)} as an example. ${bold("Replace it with your actual device.")} NVMe partitions are named ${code("nvme0n1p1")}, ${code("nvme0n1p2")} and so on; SATA and virtio disks are ${code("/dev/sda")} or ${code("/dev/vda")} with partitions ${code("sda1")}, ${code("vda1")}.`,
				},
			],
		},
		{
			title: guideStep(SLUG, "Plan the Partitions"),
			content: [
				{
					type: "note",
					variant: "warning",
					content: rich`${bold("Skip this - only if doing it by hand.")} ${code("disk-plan")} already planned the layout.`,
				},
				{
					type: "text",
					content: rich`${code("recpart plan")} shows the layout and the exact sfdisk script, without touching the disk (${code("recpart apply --dry-run")} lists the commands). To encrypt the installed system, add ${code("--encrypt")} to the plan and the apply (see ${link("recpart", "/docs/recpart")}). The default A/B layout:`,
				},
				{
					type: "table",
					headers: ["Partition", "Size", "Filesystem (label)", "Mount"],
					rows: [
						[part(1), "1 GiB", "FAT (EFI)", "/boot"],
						[part(2), AB_LAYOUT.root, "ext4 (ROOT_A)", "/ (root A)"],
						[part(3), AB_LAYOUT.root, "ext4 (ROOT_B)", "not mounted (root B)"],
						[part(4), "Remainder", "ext4 (STATE)", "/var"],
					],
					monospaceCol: 0,
				},
				{
					type: "command",
					language: "bash",
					description: "Preview the default A/B layout",
					command: `recpart plan --disk ${disk}`,
				},
				{
					type: "note",
					variant: "info",
					content: rich`${bold("Why this layout:")} A and B are the two roots. The booted root is locked and the other is unlocked, where changes are made; the installer makes root B a copy of root A. ${code("/var")} holds shared persistent data, including homes in ${code("/var/home")}. See ${link("A/B Roots", "/docs/atomic-updates")} for how a change lands.`,
				},
				{
					type: "list",
					items: [
						rich`${bold("Sizes:")} ${code("--efi-size-mb")}, ${code("--root-a-size-mb")}, ${code("--root-b-size-mb")} and ${code("--state-size-mb")} change them; both roots must be the same size.`,
						rich`${bold("Mutable layout:")} ${code("--mode mutable")} creates only EFI and one root (label ROOT).`,
						rich`${bold("Dual boot:")} don't erase the disk. Use ${code("disk-plan")}'s editor, or pass an explicit layout with ${code("--layout layout.json")}, to keep the existing EFI partition and Windows, shrink a partition to make room, and create the two roots and the state partition in the free space. On EmberOS, shrink a Windows partition from within Windows: the EmberOS image has no ${code("ntfsresize")}.`,
					],
				},
			],
		},
		{
			title: guideStep(SLUG, "Partition, Format and Mount"),
			content: [
				{
					type: "note",
					variant: "warning",
					content: rich`${bold("Skip this - only if doing it by hand.")} ${code("disk-plan")} already partitioned, formatted and mounted the disk once you confirmed.`,
				},
				{
					type: "text",
					content: rich`${bold("WARNING: the default layout erases all data on the disk.")} Review the steps with ${code("--dry-run")} first; the real run needs the confirmation token ${code("DESTROY")}.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Show every step apply would run, and anything it would refuse",
					command: commands.partition(disk, true),
				},
				{
					type: "command",
					language: "bash",
					description: "Partition, format and mount the disk",
					command: commands.partition(disk),
				},
				{
					type: "text",
					content: rich`recpart writes the partition table, formats each partition with its label, and mounts the new system: root A at ${code(target)}, the EFI partition at ${code(`${target}/boot`)} and the state partition at ${code(`${target}/var`)}. Root B stays unmounted. Its output ends with the install target and each mount.`,
				},
				{
					type: "note",
					variant: "warning",
					content: rich`${bold("Write down the root devices:")} with the default layout, root A is ${code(part(2))} and root B ${code(part(3))}. ${guideStep("installation-boot", "Install the Boot Loader and Entries")} needs both. ${code("recpart apply --json")} reports them as ${code("slot_a_device")} and ${code("slot_b_device")}.`,
				},
			],
		},
		{
			title: guideStep(SLUG, "Check the Mounts"),
			content: [
				{
					type: "command",
					language: "bash",
					description: "Confirm the new system's filesystems are mounted",
					command: `findmnt -R ${target}`,
				},
				{
					type: "text",
					content: rich`Run this after either way. You should see root A on ${code(target)}, the EFI partition on ${code(`${target}/boot`)} and the state partition on ${code(`${target}/var`)}.`,
				},
				{
					type: "text",
					content: rich`Continue to ${pageLink("installation-base")} (${guideSteps("installation-base")}).`,
				},
			],
		},
		{
			title: "Manual Partitioning (Alternative)",
			content: [
				{
					type: "note",
					variant: "warning",
					content: rich`${bold("Skip this - only if doing it by hand.")} This is the by-hand alternative to the plan and apply steps above, and to ${code("disk-plan")}. Do not run it after either.`,
				},
				{
					type: "text",
					content: rich`If you would rather partition by hand, do this instead of the plan and apply steps. It creates the same layout and labels as ${code("recpart")}, with util-linux's ${code("sfdisk")}.`,
				},
				{
					type: "command",
					language: "bash",
					description: "Write a GPT table: EFI, root A, root B (the same size) and state",
					command: `sfdisk ${disk} <<'EOF'
label: gpt
size=1GiB, type=U
size=12GiB, type=L
size=12GiB, type=L
type=L
EOF`,
				},
				{
					type: "command",
					language: "bash",
					description: "Format the four partitions",
					command: [
						`mkfs.fat -F32 -n EFI ${part(1)}`,
						`mkfs.ext4 -L ROOT_A ${part(2)}`,
						`mkfs.ext4 -L ROOT_B ${part(3)}`,
						`mkfs.ext4 -L STATE ${part(4)}`,
					],
				},
				{
					type: "command",
					language: "bash",
					description: "Mount root A, then the EFI and state partitions inside it",
					command: [
						`mount ${part(2)} ${target}`,
						`mkdir -p ${target}/boot ${target}/var`,
						`mount ${part(1)} ${target}/boot`,
						`mount ${part(4)} ${target}/var`,
					],
				},
				{
					type: "text",
					content: "Leave root B unmounted. The installer fills it as a copy of root A.",
				},
			],
		},
	],
}));
