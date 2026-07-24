import os

def run(command):

    command = command.upper()

    if command == "OFF":

        os.system("shutdown /s /t 0")

    elif command == "RESTART":

        os.system("shutdown /r /t 0")

    elif command == "LOCK":

        os.system("rundll32.exe user32.dll,LockWorkStation")

    elif command == "SLEEP":

        os.system("rundll32.exe powrprof.dll,SetSuspendState 0,1,0")