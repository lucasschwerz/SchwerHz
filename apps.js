// apps.js - catálogo da aba Aplicativos: id | categoria | nome | pacote winget | site | descrição | nome na lista do Windows (opcional)
// 1.6.2: só os mais usados de cada setor. Os ids antigos foram mantidos: eles ligam os ícones já guardados. Sem pacote, o botão abre o site oficial.
const C = { n: 'Navegadores', c: 'Comunicação', m: 'Multimídia', j: 'Jogos', d: 'Desenvolvimento', u: 'Utilitários', p: 'Periféricos', o: 'Produtividade', s: 'Privacidade e Segurança' };
const L = `chrome|n|Google Chrome|Google.Chrome|https://www.google.com/chrome/|O navegador mais usado.
firefox|n|Firefox|Mozilla.Firefox|https://www.mozilla.org/firefox/|Navegador de código aberto.|^Mozilla Firefox
operagx|n|Opera GX|Opera.OperaGX|https://www.opera.com/gx|Navegador com limite de RAM e CPU.
brave|n|Brave|Brave.Brave|https://brave.com/download/|Bloqueia anúncios sem instalar nada.
opera|n|Opera|Opera.Opera|https://www.opera.com|Navegador com VPN e barra lateral.|^Opera Stable
discord|c|Discord|Discord.Discord|https://discord.com/download|Voz e chat para jogar em equipe.
whatsapp|c|WhatsApp|9NKSQGP7F2NH|https://www.whatsapp.com/download|Mensagens e chamadas no computador.
telegram|c|Telegram|Telegram.TelegramDesktop|https://desktop.telegram.org|Mensagens com versão para desktop.
zoom|c|Zoom|Zoom.Zoom|https://zoom.us/download|Reuniões por vídeo.
teams|c|Microsoft Teams|Microsoft.Teams|https://www.microsoft.com/microsoft-teams|Reuniões e chat de trabalho ou escola.
teamspeak|c|TeamSpeak|TeamSpeakSystems.TeamSpeakClient|https://www.teamspeak.com/downloads/|Comunicação por voz de baixa latência.
obs|m|OBS Studio|OBSProject.OBSStudio|https://obsproject.com/download|Gravação e live gratuitas.
vlc|m|VLC|VideoLAN.VLC|https://www.videolan.org/vlc/|Abre quase qualquer vídeo.|VLC media
spotify|m|Spotify|Spotify.Spotify|https://www.spotify.com/download/|Música por streaming. Pode falhar se o programa estiver como administrador.
capcut|m|CapCut|ByteDance.CapCut|https://www.capcut.com|Edita vídeos e clipes com facilidade.
medal|m|Medal|MedalB.V.Medal|https://medal.tv|Grava clipes das suas jogadas.
audacity|m|Audacity|Audacity.Audacity|https://www.audacityteam.org/download/|Grava e edita áudio.
gimp|m|GIMP|GIMP.GIMP|https://www.gimp.org/downloads/|Editor de fotos completo e gratuito.
paintnet|m|Paint.NET|dotPDN.PaintDotNet|https://www.getpaint.net|Edição rápida de imagens.
steam|j|Steam|Valve.Steam|https://store.steampowered.com/about/|Loja e launcher oficial do CS2.
epic|j|Epic Games Launcher|EpicGames.EpicGamesLauncher|https://store.epicgames.com/download|Loja e launcher da Epic Games.
riot|j|Riot Games (VALORANT / LoL)||https://playvalorant.com|O download é feito pelo site oficial da Riot.|VALORANT|Riot Client
ea|j|EA app|ElectronicArts.EADesktop|https://www.ea.com/ea-app|Launcher dos jogos da EA.
battlenet|j|Battle.net|Blizzard.BattleNet|https://www.blizzard.com/apps/battle.net/desktop|Launcher dos jogos da Blizzard.
ubisoft|j|Ubisoft Connect|Ubisoft.Connect|https://www.ubisoft.com/ubisoft-connect|Launcher dos jogos da Ubisoft, como Rainbow Six.
roblox|j|Roblox|Roblox.Roblox|https://www.roblox.com/download|Cliente oficial do Roblox.|^Roblox Player
minecraft|j|Minecraft Launcher|Mojang.MinecraftLauncher|https://www.minecraft.net/download|Launcher oficial do Minecraft.
faceit|j|FACEIT||https://www.faceit.com|O cliente e o anti-cheat são baixados no site oficial.
gclub|j|Gamers Club||https://gamersclub.gg|O anti-cheat é baixado no site oficial.
vscode|d|Visual Studio Code|Microsoft.VisualStudioCode|https://code.visualstudio.com|Editor de código.|Visual Studio Code
vstudio|d|Visual Studio Community|Microsoft.VisualStudio.2022.Community|https://visualstudio.microsoft.com|Ambiente completo para C# e C++.
git|d|Git|Git.Git|https://git-scm.com/download/win|Controle de versão.|^Git( |$)
ghdesktop|d|GitHub Desktop|GitHub.GitHubDesktop|https://desktop.github.com|Git com janela e botões.
node|d|Node.js LTS|OpenJS.NodeJS.LTS|https://nodejs.org|Roda JavaScript fora do navegador.|^Node\\.js
npp|d|Notepad++|Notepad++.Notepad++|https://notepad-plus-plus.org/downloads/|Editor de texto leve, bom para cfg.
docker|d|Docker Desktop|Docker.DockerDesktop|https://www.docker.com/products/docker-desktop/|Aplicações em contêineres.
python|d|Python|Python.Python.3.14|https://www.python.org/downloads/|Linguagem de programação.|^Python [0-9]
7zip|u|7-Zip|7zip.7zip|https://www.7-zip.org/download.html|Compactador gratuito e de código aberto.
winrar|u|WinRAR|RARLab.WinRAR|https://www.rarlab.com/download.htm|Compactador de arquivos (versão de avaliação).
vcredist|u|Visual C++ Redistributable|Microsoft.VCRedist.2015+.x64,Microsoft.VCRedist.2015+.x86|https://www.microsoft.com/download/details.aspx?id=48145|Bibliotecas que muitos jogos e programas exigem (x64 e x86).|Visual C\\+\\+.*Redistributable
directx|u|DirectX (Runtime)|Microsoft.DirectX|https://www.microsoft.com/download/details.aspx?id=35|Componentes de DirectX que alguns jogos mais antigos usam.|^$
afterburner|u|MSI Afterburner|Guru3D.Afterburner|https://www.msi.com/Landing/afterburner|FPS na tela e controle da placa de vídeo.
hwinfo|u|HWiNFO|REALiX.HWiNFO|https://www.hwinfo.com/download/|Temperaturas e sensores do PC.
hwmonitor|u|HWMonitor|CPUID.HWMonitor|https://www.cpuid.com/softwares/hwmonitor.html|Temperaturas, tensões e ventoinhas.|HWMonitor
cpuz|u|CPU-Z|CPUID.CPU-Z|https://www.cpuid.com/softwares/cpu-z.html|Detalhes de processador e memória.|CPU-Z
gpuz|u|GPU-Z|TechPowerUp.GPU-Z|https://www.techpowerup.com/gpuz/|Detalhes da placa de vídeo.|GPU-Z
cdi|u|CrystalDiskInfo|CrystalDewWorld.CrystalDiskInfo|https://crystalmark.info/en/software/crystaldiskinfo/|Saúde do SSD e do HD.
ddu|u|Display Driver Uninstaller|Wagnardsoft.DisplayDriverUninstaller|https://www.wagnardsoft.com|Remove o driver de vídeo por completo. Use só se tiver problema.
qbit|u|qBittorrent|qBittorrent.qBittorrent|https://www.qbittorrent.org/download|Torrent sem anúncios.
rufus|u|Rufus|Rufus.Rufus|https://rufus.ie/|Cria pendrive de instalação.
anydesk|u|AnyDesk|AnyDesk.AnyDesk|https://anydesk.com|Acesso remoto. Nunca aceite conexão de quem você não conhece.
teamviewer|u|TeamViewer|TeamViewer.TeamViewer|https://www.teamviewer.com|Acesso remoto. Nunca aceite conexão de quem você não conhece.
powertoys|u|PowerToys|Microsoft.PowerToys|https://learn.microsoft.com/windows/powertoys/install|Ferramentas extras para o Windows.
revo|u|Revo Uninstaller|RevoUninstaller.RevoUninstaller|https://www.revouninstaller.com|Desinstala e procura restos.
ghub|p|Logitech G HUB|Logitech.GHUB|https://www.logitechg.com/innovation/g-hub.html|Mouse e teclado Logitech G.
razer|p|Razer Synapse|RazerInc.RazerInstaller.Synapse4|https://www.razer.com/synapse-4|Mouse, teclado e headset Razer.
steelseries|p|SteelSeries GG|SteelSeries.GG|https://steelseries.com/gg|Periféricos SteelSeries.
icue|p|Corsair iCUE|Corsair.iCUE.5|https://www.corsair.com/icue|Periféricos, luzes e ventoinhas Corsair.|Corsair iCUE
office|o|Microsoft 365|Microsoft.Office|https://www.office.com|Word, Excel e PowerPoint. Precisa de assinatura.|^Microsoft (365|Office)
acrobat|o|Adobe Acrobat Reader|Adobe.Acrobat.Reader.64-bit|https://get.adobe.com/reader/|Abre, assina e comenta PDF.|Adobe Acrobat
libreoffice|o|LibreOffice|TheDocumentFoundation.LibreOffice|https://www.libreoffice.org|Documentos e planilhas de graça.
notion|o|Notion|Notion.Notion|https://www.notion.com/desktop|Notas, tarefas e bases de dados.
dropbox|o|Dropbox|Dropbox.Dropbox|https://www.dropbox.com/install|Arquivos na nuvem.
gdrive|o|Google Drive|Google.GoogleDrive|https://www.google.com/drive/download/|Arquivos na nuvem, com pasta no PC.
malwarebytes|s|Malwarebytes|Malwarebytes.Malwarebytes|https://www.malwarebytes.com|Procura vírus que escaparam.
bitwarden|s|Bitwarden|Bitwarden.Bitwarden|https://bitwarden.com/download/|Guarda senhas com criptografia.
proton|s|Proton VPN|Proton.ProtonVPN|https://protonvpn.com|VPN com plano gratuito.
nord|s|NordVPN|NordSecurity.NordVPN|https://nordvpn.com|VPN paga.
surfshark|s|Surfshark|Surfshark.Surfshark|https://surfshark.com|VPN paga.
express|s|ExpressVPN|ExpressVPN.ExpressVPN|https://www.expressvpn.com|VPN paga.`;
const ESS = new Set(['7zip', 'vcredist', 'directx', 'discord', 'steam']);
const rx = s => '^' + s.replace(/ \(.*/, '').replace(/[.+?^${}()|[\]\\]/g, '\\$&');
// apps que também vêm pela Microsoft Store: ficam fora da lista de programas do Windows, e só o nome do pacote mostra que estão instalados
const LOJA = { minecraft: 'Microsoft.4297127D64EC6' };
module.exports = L.split('\n').map(x => { const [id, c, n, w, url, d, ...m] = x.split('|'); return { id, cat: C[c], ess: ESS.has(id) ? 1 : 0, n, d, w: w ? w.split(',') : [], url, m: m.length ? m.join('|') : rx(n), loja: LOJA[id] || '' }; });
module.exports.naLoja = t => { const l = new Set(String(t || '').split(/\r?\n/).map(x => x.trim())); return module.exports.filter(h => h.loja && l.has(h.loja)).map(h => h.id); };
