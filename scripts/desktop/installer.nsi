Unicode true
Name "${PRODUCT}"
OutFile "${DIST}\${PRODUCT}-Windows-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\${INSTALL_FOLDER}"
Icon "${PRODUCT_ICON}"
RequestExecutionLevel user
SetCompressor /SOLID lzma
AutoCloseWindow true
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles

Section
  IfFileExists "$INSTDIR\${PRODUCT}.exe" 0 +2
  ExecWait '"$INSTDIR\${PRODUCT}.exe" --stop'
  IfFileExists "$INSTDIR\${LEGACY_EXECUTABLE}.exe" 0 +2
  ExecWait '"$INSTDIR\${LEGACY_EXECUTABLE}.exe" --stop'
  SetOutPath "$INSTDIR"
  File "${DIST}\${PRODUCT}.exe"
  SetOutPath "$INSTDIR\payload"
  File /r "${PAYLOAD}\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateDirectory "$SMPROGRAMS\${MENU_FOLDER}"
  CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\${PRODUCT}.lnk" "$INSTDIR\${PRODUCT}.exe"
  CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\Stop ${PRODUCT}.lnk" "$INSTDIR\${PRODUCT}.exe" "--stop"
  CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\${MENU_FOLDER}.lnk" "$INSTDIR\${PRODUCT}.exe"
  IfSilent +2
  Exec '"$INSTDIR\${PRODUCT}.exe"'
SectionEnd

Section "Uninstall"
  ExecWait '"$INSTDIR\${PRODUCT}.exe" --stop'
  Delete "$DESKTOP\${MENU_FOLDER}.lnk"
  RMDir /r "$SMPROGRAMS\${MENU_FOLDER}"
  RMDir /r "$INSTDIR\payload"
  Delete "$INSTDIR\${PRODUCT}.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
