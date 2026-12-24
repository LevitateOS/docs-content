import { distroPage } from "../../types";
import { rich, code } from "../../rich-text";
import { bootArgs, commands, DEVICE_PLACEHOLDERS, EXAMPLE_DISK, UEFI_VARS } from "../../install";
import { admin, network, PAGE_TITLES, RECIPE, services } from "../../pages";

const disk = EXAMPLE_DISK.disk;
const target = EXAMPLE_DISK.target;

export default distroPage((d) => ({
	title: PAGE_TITLES.troubleshooting,
	intro: `Give the problem to your AI first, with the exact error message. If the computer won't start, or your AI can't run, start here.`,
	sections: [
		{
			title: "Install Issues",
			content: [
				{
					type: "qa",
					items: [
						{
							question: "recsetup refuses root B",
							answer: [
								{
									type: "text",
									content: rich`Root B must be the empty partition ${code("recpart")} made next to root A: on root A's disk, with the Linux type, and exactly root A's size. The refusal says what the partition you named is and holds, and names the partitions that would do. Use one of those. To erase the partition you named anyway, pass the flag the refusal prints, ${code("--slot-b-erase")} with that partition's exact PARTUUID: everything on it is lost.`,
								},
								{
									type: "command",
									language: "bash",
									description: "List the partitions with their sizes, labels and filesystems",
									command: "lsblk -o NAME,SIZE,LABEL,FSTYPE",
								},
							],
						},
						{
							question: "recsetup refuses a request after an interrupted one",
							answer: [
								{
									type: "text",
									content: rich`recsetup keeps what an unfinished request did under ${code(`${target}/var/lib/recsetup`)}. The same request again resumes it. A changed request replaces it (it says so), unless the earlier one left something the new one does not undo, such as autologin, a root password or a user: then it lists each with the command that undoes it, and ${code("--keep-earlier")} keeps them instead. ${code("--restart")} runs every step of the new request again. A boot request over an unfinished configuration is refused: finish the configuration first, or pass ${code("--boot-unfinished")} and configure the booted system afterwards. Once the boot step has copied root A to root B, only the same request is taken.`,
								},
							],
						},
						{
							question: "recpart refuses the disk",
							answer: [
								{
									type: "text",
									content: rich`It prints the check that failed, an error code and what to do. ${code("--dry-run")} runs the same checks without changing anything.`,
								},
								{
									type: "command",
									language: "bash",
									description: "Show the steps and anything apply would refuse",
									command: commands.partition(disk, true),
								},
							],
						},
					],
				},
			],
		},
		{
			title: "Boot Issues",
			content: [
				{
					type: "qa",
					items: [
						{
							question: "System fails to boot",
							answer: [
								{
									type: "text",
									content: "Boot from the ISO again and check the installed boot files:",
								},
								{
									type: "command",
									language: "bash",
									description: "Mount root A, the EFI partition and the state partition",
									command: EXAMPLE_DISK.mounts.map((m) => `mount ${m.device} ${m.path}`),
								},
								{
									type: "command",
									language: "bash",
									description:
										"Check that both root entries and root A's kernel are on the EFI partition",
									command: [`ls ${target}/boot/loader/entries`, `ls ${target}/boot/${d.osId}-a`],
								},
								{
									type: "text",
									content: rich`You should see ${code(`${d.osId}-a.conf`)} and ${code(`${d.osId}-b.conf`)}, and ${code("vmlinuz")} and ${code("initramfs.img")} for root A. Each entry's ${code("options")} line names its root by ${code("root=PARTUUID=")}; compare it with ${code(`blkid -s PARTUUID ${EXAMPLE_DISK.slot_a}`)}.`,
								},
								{
									type: "text",
									content: rich`Put root A's partition (the one mounted at ${code(target)}) in place of ${code(DEVICE_PLACEHOLDERS.slotA)}, and root B's in place of ${code(DEVICE_PLACEHOLDERS.slotB)}: the partition next to root A on the same disk, of the same size. ${code("lsblk -o NAME,SIZE,LABEL,FSTYPE")} shows them.`,
								},
								{
									type: "command",
									language: "bash",
									description: "Reinstall systemd-boot and the A/B boot layout",
									command: commands.boot(target, bootArgs(EXAMPLE_DISK) as string),
								},
							],
						},
						{
							question: "The computer starts another system",
							answer: [
								{
									type: "text",
									content: rich`The installed system has its own entry in the firmware's boot menu, named ${d.osName}. Open that menu while the computer starts (usually F12, F8 or Esc) and choose ${d.osName}. To make it the default, move it to the top of the boot order in the firmware settings. If ${d.osName} is not in the menu, the firmware variables could not be written during the install; the install said so. Then choose the disk ${d.osName} is on: it starts through ${code("EFI/BOOT/BOOTX64.EFI")} on that disk's EFI partition.`,
								},
							],
						},
						{
							question: "Bootloader not found (UEFI)",
							answer: [
								{
									type: "text",
									content: `Ensure you booted in UEFI mode and the ESP is mounted correctly. If your computer only offers 'Legacy' or 'CSM' boot, ${d.osName} cannot start on it.`,
								},
								{
									type: "command",
									language: "bash",
									description: "Check if EFI variables are accessible",
									command: `ls ${UEFI_VARS}`,
								},
								{
									type: "command",
									language: "bash",
									description: "Verify ESP is mounted at /boot",
									command: "findmnt /boot",
								},
							],
						},
						{
							question: "Secure Boot",
							answer: [
								{
									type: "text",
									content: rich`Current releases boot unsigned files, so Secure Boot must stay off: with it on, the firmware refuses the loader. If the machine reports a security violation at boot, turn Secure Boot off in the firmware settings and start again.`,
								},
								{
									type: "text",
									content: rich`On a signed release the first boot with Secure Boot on opens MokManager instead of starting the system: shim, which the firmware trusts, does not know ${d.osName}'s key yet. Enroll it once per machine: choose ${code("Enroll key from disk")}, select ${code(`enroll-${d.osId}-key.cer`)} on the installation medium's EFI partition, confirm, and reboot. The key stays in the firmware, so later boots start straight into ${d.osName}.`,
								},
								{
									type: "text",
									content: rich`After enrolling, ${code("recboot status")} reports ${code("Secure Boot: on")}, that the key is enrolled, and the kernel's lockdown level. Under Secure Boot, unsigned kernel modules do not load, writes to ${code("/dev/mem")} and unsigned kexec are refused, and hibernation is off; these are the price of the locked-down boot, not a defect.`,
								},
							],
						},
						{
							question: "The other root did not start",
							answer: [
								{
									type: "text",
									content: rich`The boot default is the root that last finished starting. When the other root does not finish starting, the next boot starts the previous root again. From 1.1 on, the same happens when it did start but a service failed that worked before: ${code("recab status")} says "held back" and names it, and ${code("recab keep")}, run on that root, makes it the default anyway. ${code("recab status")} shows which root is booted, which is the other and what boots next; ${code("recab health")} shows how startup ended. To start over from the running system, run ${code("recab copy")}: it overwrites the other root with a copy of the booted root. From 1.3 on, when the other root has changes of its own, it refuses until you add ${code("--discard-changes")}, which drops them.`,
								},
								{
									type: "command",
									language: "bash",
									description: "Show the booted root, the other root and what boots next",
									command: "recab status",
								},
							],
						},
					],
				},
			],
		},
		{
			title: "Network Issues",
			content: [
				{
					type: "qa",
					items: [
						{
							question: "No network after reboot",
							answer: [
								{
									type: "command",
									language: "bash",
									description: "Check the interfaces and their addresses",
									command: "ip addr",
								},
								{
									type: "command",
									language: "bash",
									description: `Check that ${network(d).daemon} runs`,
									command: services(d).status(network(d).daemon),
								},
								{
									type: "command",
									language: "bash",
									description: "Start it now and at every boot",
									command: services(d).enable(network(d).daemon),
								},
							],
						},
						{
							question: "WiFi adapter not detected",
							answer: [
								{
									type: "command",
									language: "bash",
									description: "List wireless devices",
									command: network(d).listWifi,
								},
								{ type: "text", content: network(d).firmware },
							],
						},
					],
				},
			],
		},
		{
			title: "Package Issues",
			content: [
				{
					type: "qa",
					items: [
						{
							question: "Package installation fails",
							answer: [
								{
									type: "text",
									content: rich`Recipe reports the failure and names the failing step. See what it holds and which step is done:`,
								},
								{
									type: "command",
									language: "bash",
									description: "See the state of the program",
									command: `${admin(d)} recipe state packagename`,
								},
								{
									type: "text",
									content: rich`Inspect ${code("recipe explain packagename")}: downloads need every server and redirect target in the recipe's ${code("NEEDS.network")}. Caller ${code("--network-host")} and ${code("--no-network")} can only restrict it. The full log of every run is under ${code(`${RECIPE.state}/logs/`)}.`,
								},
								{
									type: "command",
									language: "bash",
									description: "Retry from scratch: clean up the program, then install again",
									command: [
										`${admin(d)} recipe cleanup packagename`,
										`${admin(d)} recipe install packagename`,
									],
								},
							],
						},
					],
				},
			],
		},
	],
}));
