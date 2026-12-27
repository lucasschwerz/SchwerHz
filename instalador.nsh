; instalador.nsh - quem ainda tem o programa com o nome antigo aberto: ele precisa fechar antes de o nome novo entrar no lugar.
; Espera ele sair sozinho (é o que acontece ao atualizar por dentro do programa), depois fecha. Se estiver como administrador, pede para a pessoa fechar.
!macro lbAberto
  nsExec::Exec `"$SYSDIR\cmd.exe" /C tasklist /FI "IMAGENAME eq Luquinhas Boost.exe" /FO CSV /NH | "$SYSDIR\findstr.exe" /B /I /C:"\"Luquinhas Boost.exe\""`
  Pop $R8
!macroend
!macro customInit
  Push $R8
  Push $R9
  StrCpy $R9 0
  lb_espera:
    !insertmacro lbAberto
    StrCmp $R8 0 0 lb_fim
    IntOp $R9 $R9 + 1
    IntCmp $R9 10 lb_fecha 0 lb_fecha
    Sleep 500
    Goto lb_espera
  lb_fecha:
    nsExec::Exec `"$SYSDIR\taskkill.exe" /F /IM "Luquinhas Boost.exe"`
    Pop $R8
    Sleep 800
    !insertmacro lbAberto
    StrCmp $R8 0 0 lb_fim
    StrCmp $LANGUAGE 1046 lb_pt
    StrCmp $LANGUAGE 1034 lb_es
    StrCmp $LANGUAGE 3082 lb_es
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Luquinhas Boost (now called SchwerHz) is still open. Close it: right-click its icon next to the clock and choose Quit. Then click Retry." /SD IDCANCEL IDRETRY lb_fecha
    Abort
  lb_pt:
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "O Luquinhas Boost (que agora se chama SchwerHz) ainda está aberto. Feche: botão direito no ícone dele, perto do relógio, e Encerrar. Depois clique em Repetir." /SD IDCANCEL IDRETRY lb_fecha
    Abort
  lb_es:
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Luquinhas Boost (que ahora se llama SchwerHz) sigue abierto. Ciérralo: clic derecho en su icono, junto al reloj, y Salir. Después haz clic en Reintentar." /SD IDCANCEL IDRETRY lb_fecha
    Abort
  lb_fim:
  Pop $R9
  Pop $R8
!macroend
