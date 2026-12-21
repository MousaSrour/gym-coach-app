# Makes a backup every day at 13:00 on this Windows computer, or as soon as it
# is on again. Run it once; running it again replaces the old schedule.
# To stop: Unregister-ScheduledTask -TaskName 'Fitnamo backup'
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$node = (Get-Command node).Source

# conhost keeps a black window from flashing up every day.
$action = New-ScheduledTaskAction -Execute 'conhost.exe' -WorkingDirectory $root `
  -Argument "--headless `"$node`" scripts/backup.ts --scheduled"
$trigger = New-ScheduledTaskTrigger -Daily -At '13:00'
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 3 `
  -RestartInterval (New-TimeSpan -Minutes 30) -ExecutionTimeLimit (New-TimeSpan -Hours 1)

Register-ScheduledTask -TaskName 'Fitnamo backup' -Action $action -Trigger $trigger `
  -Settings $settings -Description 'Copies the Fitnamo database to this computer.' -Force
