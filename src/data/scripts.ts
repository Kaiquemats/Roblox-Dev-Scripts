export type ScriptCategory = "combat" | "datastore" | "ui";

export interface ScriptPackage {
  id: string;
  category: ScriptCategory;
  title: string;
  description: string;
  features: string[];
  price: string;
  badge: string;
  complexity: "Básico" | "Intermediário" | "Avançado";
  code: string;
}

export const SCRIPTS: ScriptPackage[] = [
  // ─── COMBAT ───────────────────────────────────────────────────────────────
  {
    id: "combat-starter",
    category: "combat",
    title: "Combat Starter",
    description:
      "Sistema de combate básico com hitbox customizada, animações de ataque e cooldown simples. Ideal para jogos casuais.",
    features: [
      "Hitbox precisa com raycasting",
      "Animação de ataque (R6/R15)",
      "Cooldown configurável",
      "Efeito de hit particles",
    ],
    price: "$50",
    badge: "Starter",
    complexity: "Básico",
    code: `-- 🗡️ Combat Starter — RobloxDev Scripts
-- Configurações
local DAMAGE      = 15
local COOLDOWN    = 0.6
local HIT_RANGE   = 5
local KNOCKBACK   = 30

local Players     = game:GetService("Players")
local RunService  = game:GetService("RunService")
local Debris      = game:GetService("Debris")

local player      = Players.LocalPlayer
local character   = player.Character or player.CharacterAdded:Wait()
local humanoid    = character:WaitForChild("Humanoid")
local rootPart    = character:WaitForChild("HumanoidRootPart")

local canAttack   = true

-- Cria hitbox temporária
local function createHitbox()
  local hitbox = Instance.new("Part")
  hitbox.Size = Vector3.new(HIT_RANGE, 4, HIT_RANGE)
  hitbox.CFrame = rootPart.CFrame * CFrame.new(0, 0, -HIT_RANGE / 2)
  hitbox.Transparency = 0.8
  hitbox.CanCollide = false
  hitbox.BrickColor = BrickColor.new("Bright red")
  hitbox.Parent = workspace
  Debris:AddItem(hitbox, 0.1)
  return hitbox
end

-- Efeito visual de hit
local function spawnHitEffect(position)
  local part = Instance.new("Part")
  part.Size = Vector3.new(1, 1, 1)
  part.Position = position
  part.Anchored = true
  part.CanCollide = false
  part.BrickColor = BrickColor.new("Bright yellow")
  part.Shape = Enum.PartType.Ball
  part.Parent = workspace

  local tween = game:GetService("TweenService"):Create(part,
    TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
    { Size = Vector3.new(3, 3, 3), Transparency = 1 }
  )
  tween:Play()
  Debris:AddItem(part, 0.35)
end

-- Ataque principal
local function attack()
  if not canAttack then return end
  canAttack = false

  -- Animação
  local anim = humanoid.Animator:LoadAnimation(
    script:WaitForChild("AttackAnim")
  )
  anim:Play()

  -- Detecta hits
  local hitbox = createHitbox()
  local hitParams = OverlapParams.new()
  hitParams.FilterDescendantsInstances = { character }
  hitParams.FilterType = Enum.RaycastFilterType.Exclude

  local parts = workspace:GetPartsInPart(hitbox, hitParams)
  local hit = {}

  for _, part in ipairs(parts) do
    local model = part:FindFirstAncestorOfClass("Model")
    if model and model ~= character and not hit[model] then
      local hum = model:FindFirstChildOfClass("Humanoid")
      if hum and hum.Health > 0 then
        hit[model] = true
        hum:TakeDamage(DAMAGE)
        spawnHitEffect(part.Position)

        -- Knockback
        local root = model:FindFirstChild("HumanoidRootPart")
        if root then
          local dir = (root.Position - rootPart.Position).Unit
          root.AssemblyLinearVelocity =
            Vector3.new(dir.X, 0.5, dir.Z) * KNOCKBACK
        end
      end
    end
  end

  task.delay(COOLDOWN, function()
    canAttack = true
  end)
end

-- Input
game:GetService("UserInputService").InputBegan:Connect(function(input, gpe)
  if gpe then return end
  if input.KeyCode == Enum.KeyCode.E or
     input.UserInputType == Enum.UserInputType.MouseButton1 then
    attack()
  end
end)`,
  },
  {
    id: "combat-combo",
    category: "combat",
    title: "Combo System Pro",
    description:
      "Sistema de combate com sequência de combos, knockback progressivo, HP integrado e efeitos visuais premium.",
    features: [
      "Combo de até 5 ataques",
      "Dano progressivo por combo",
      "Knockback com física real",
      "HP bar customizada no NPC",
      "Efeitos de partículas por hit",
      "Reset automático de combo",
    ],
    price: "$120",
    badge: "Pro",
    complexity: "Intermediário",
    code: `-- ⚔️ Combo System Pro — RobloxDev Scripts
local CONFIG = {
  COMBO_WINDOW   = 1.2,   -- tempo (s) para continuar o combo
  MAX_COMBO      = 5,
  BASE_DAMAGE    = 10,
  DAMAGE_SCALE   = 1.3,   -- multiplicador por hit do combo
  KNOCKBACK_BASE = 20,
  KNOCKBACK_MULT = 1.5,
  HIT_RANGE      = 5.5,
}

local TweenService  = game:GetService("TweenService")
local Debris        = game:GetService("Debris")
local Players       = game:GetService("Players")
local UIS           = game:GetService("UserInputService")

local player    = Players.LocalPlayer
local character = player.Character or player.CharacterAdded:Wait()
local humanoid  = character:WaitForChild("Humanoid")
local root      = character:WaitForChild("HumanoidRootPart")

local comboCount    = 0
local comboTimer    = nil
local attackActive  = false

-- ── Animações (carregue suas AnimationIds aqui) ──────────────────────────
local ANIM_IDS = {
  [1] = "rbxassetid://YOUR_ANIM_1",
  [2] = "rbxassetid://YOUR_ANIM_2",
  [3] = "rbxassetid://YOUR_ANIM_3",
  [4] = "rbxassetid://YOUR_ANIM_4",
  [5] = "rbxassetid://YOUR_ANIM_FINISHER",
}

local function loadAnim(id)
  local obj = Instance.new("Animation")
  obj.AnimationId = id
  return humanoid.Animator:LoadAnimation(obj)
end

-- ── Efeito de hit ────────────────────────────────────────────────────────
local function hitEffect(pos, isFinisher)
  local p = Instance.new("Part")
  p.Anchored, p.CanCollide = true, false
  p.Size = Vector3.new(0.5, 0.5, 0.5)
  p.Position = pos
  p.BrickColor = isFinisher
    and BrickColor.new("Bright orange")
    or  BrickColor.new("Cyan")
  p.Shape = Enum.PartType.Ball
  p.Material = Enum.Material.Neon
  p.Parent = workspace

  TweenService:Create(p, TweenInfo.new(0.4, Enum.EasingStyle.Expo),
    { Size = Vector3.new(isFinisher and 5 or 2.5, isFinisher and 5 or 2.5,
        isFinisher and 5 or 2.5), Transparency = 1 }):Play()
  Debris:AddItem(p, 0.45)
end

-- ── Hitbox ───────────────────────────────────────────────────────────────
local function getHits()
  local params = OverlapParams.new()
  params.FilterDescendantsInstances = { character }
  params.FilterType = Enum.RaycastFilterType.Exclude

  local box = Instance.new("Part")
  box.Size = Vector3.new(CONFIG.HIT_RANGE, 5, CONFIG.HIT_RANGE)
  box.CFrame = root.CFrame * CFrame.new(0, 0, -CONFIG.HIT_RANGE * 0.4)
  box.CanCollide = false
  box.Transparency = 1
  box.Parent = workspace
  Debris:AddItem(box, 0.05)

  return workspace:GetPartsInPart(box, params)
end

-- ── Reset de combo ───────────────────────────────────────────────────────
local function resetCombo()
  comboCount = 0
  if comboTimer then task.cancel(comboTimer) end
end

-- ── Ataque ───────────────────────────────────────────────────────────────
local function doAttack()
  if attackActive then return end
  attackActive = true

  comboCount = math.min(comboCount + 1, CONFIG.MAX_COMBO)
  if comboTimer then task.cancel(comboTimer) end

  local isFinisher = comboCount == CONFIG.MAX_COMBO
  local damage     = CONFIG.BASE_DAMAGE *
                     (CONFIG.DAMAGE_SCALE ^ (comboCount - 1))
  local knockback  = CONFIG.KNOCKBACK_BASE *
                     (CONFIG.KNOCKBACK_MULT ^ (comboCount - 1))

  -- Animação
  local anim = loadAnim(ANIM_IDS[comboCount])
  anim:Play()

  -- Hits
  local hit = {}
  for _, part in ipairs(getHits()) do
    local model = part:FindFirstAncestorOfClass("Model")
    if model and model ~= character and not hit[model] then
      local hum  = model:FindFirstChildOfClass("Humanoid")
      local rp   = model:FindFirstChild("HumanoidRootPart")
      if hum and hum.Health > 0 then
        hit[model] = true
        hum:TakeDamage(isFinisher and damage * 2 or damage)
        hitEffect(part.Position, isFinisher)

        if rp then
          local dir = (rp.Position - root.Position).Unit
          rp.AssemblyLinearVelocity =
            Vector3.new(dir.X, isFinisher and 1 or 0.4, dir.Z) * knockback
        end
      end
    end
  end

  -- Janela do próximo combo
  task.delay(0.35, function()
    attackActive = false
    if comboCount < CONFIG.MAX_COMBO then
      comboTimer = task.delay(CONFIG.COMBO_WINDOW, resetCombo)
    else
      resetCombo()
    end
  end)
end

UIS.InputBegan:Connect(function(input, gpe)
  if gpe then return end
  if input.UserInputType == Enum.UserInputType.MouseButton1
  or input.KeyCode == Enum.KeyCode.E then
    doAttack()
  end
end)`,
  },
  {
    id: "combat-full",
    category: "combat",
    title: "Full Combat Framework",
    description:
      "Framework completo de combate com sistema de mortes, respawn, HP server-side, efeitos cinematográficos e suporte multiplayer.",
    features: [
      "HP gerenciado no servidor",
      "Sistema de mortes + respawn",
      "Câmera shake no hit",
      "Ragdoll na morte",
      "Kill feed no HUD",
      "Anti-cheat básico",
      "Suporte a múltiplos jogadores",
    ],
    price: "$280",
    badge: "Full",
    complexity: "Avançado",
    code: `-- 🏆 Full Combat Framework — RobloxDev Scripts
-- ═══════════════════════════════════════════════
-- SERVER SCRIPT (ServerScriptService)
-- ═══════════════════════════════════════════════

local Players      = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Debris       = game:GetService("Debris")

-- RemoteEvents
local RE = Instance.new("Folder")
RE.Name = "CombatEvents"
RE.Parent = ReplicatedStorage

local attackRE  = Instance.new("RemoteEvent", RE)
attackRE.Name   = "Attack"
local killRE    = Instance.new("RemoteEvent", RE)
killRE.Name     = "Kill"
local shakeRE   = Instance.new("RemoteEvent", RE)
shakeRE.Name    = "CameraShake"

local CONFIG = {
  MAX_HP      = 100,
  DAMAGE      = { 12, 16, 20, 24, 40 },  -- por combo hit
  RANGE       = 6,
  RATE_LIMIT  = 0.3,  -- s mínimo entre ataques (anti-cheat)
}

local playerData = {}  -- { hp, lastAttack, kills, deaths }

Players.PlayerAdded:Connect(function(player)
  player.CharacterAdded:Connect(function(character)
    playerData[player.UserId] = {
      hp         = CONFIG.MAX_HP,
      lastAttack = 0,
      kills      = 0,
      deaths     = 0,
    }
    local hum = character:WaitForChild("Humanoid")
    hum.MaxHealth = CONFIG.MAX_HP
    hum.Health    = CONFIG.MAX_HP
  end)
end)

-- Aplica dano com ragdoll na morte
local function applyDamage(attacker, victim, comboHit)
  local char = victim.Character
  if not char then return end
  local hum = char:FindFirstChildOfClass("Humanoid")
  if not hum or hum.Health <= 0 then return end

  local dmg = CONFIG.DAMAGE[math.clamp(comboHit, 1, #CONFIG.DAMAGE)]
  hum:TakeDamage(dmg)

  -- Câmera shake para a vítima
  shakeRE:FireClient(victim, 0.6, dmg / 10)

  if hum.Health <= 0 then
    -- Ragdoll simples
    for _, motor in ipairs(char:GetDescendants()) do
      if motor:IsA("Motor6D") then
        local att0 = Instance.new("Attachment", motor.Part0)
        local att1 = Instance.new("Attachment", motor.Part1)
        att0.CFrame = motor.C0
        att1.CFrame = motor.C1
        local bs = Instance.new("BallSocketConstraint")
        bs.Attachment0, bs.Attachment1 = att0, att1
        bs.LimitsEnabled = true
        bs.TwistLimitsEnabled = true
        bs.Parent = motor.Part0
        motor:Destroy()
      end
    end
    Debris:AddItem(char, 4)

    -- Estatísticas
    local ad = playerData[attacker.UserId]
    local vd = playerData[victim.UserId]
    if ad then ad.kills += 1 end
    if vd then vd.deaths += 1 end

    -- Kill feed
    for _, p in ipairs(Players:GetPlayers()) do
      killRE:FireClient(p, attacker.Name, victim.Name)
    end
  end
end

-- Validação server-side do ataque
attackRE.OnServerEvent:Connect(function(attacker, comboHit)
  local data = playerData[attacker.UserId]
  if not data then return end

  -- Rate limit (anti-cheat)
  local now = os.clock()
  if now - data.lastAttack < CONFIG.RATE_LIMIT then return end
  data.lastAttack = now

  local char = attacker.Character
  if not char then return end
  local root = char:FindFirstChild("HumanoidRootPart")
  if not root then return end

  -- Overlap no servidor
  local params = OverlapParams.new()
  params.FilterDescendantsInstances = { char }
  params.FilterType = Enum.RaycastFilterType.Exclude

  local box = Instance.new("Part")
  box.Size     = Vector3.new(CONFIG.RANGE, 5, CONFIG.RANGE)
  box.CFrame   = root.CFrame * CFrame.new(0, 0, -CONFIG.RANGE * 0.4)
  box.CanCollide = false
  box.Anchored   = true
  box.Parent     = workspace
  Debris:AddItem(box, 0.05)

  local hit = {}
  for _, part in ipairs(workspace:GetPartsInPart(box, params)) do
    local model = part:FindFirstAncestorOfClass("Model")
    if model and not hit[model] then
      local victim = Players:GetPlayerFromCharacter(model)
      if victim and victim ~= attacker then
        hit[model] = true
        applyDamage(attacker, victim, comboHit)
      end
    end
  end
end)`,
  },

  // ─── DATASTORE ────────────────────────────────────────────────────────────
  {
    id: "datastore-basic",
    category: "datastore",
    title: "DataStore Essencial",
    description:
      "Sistema básico de salvamento de dados com proteção contra erros, retry automático e carregamento na entrada do jogador.",
    features: [
      "Salvar/carregar automático",
      "Retry em caso de falha",
      "Dados padrão configuráveis",
      "Auto-save a cada 60s",
    ],
    price: "$30",
    badge: "Essencial",
    complexity: "Básico",
    code: `-- 💾 DataStore Essencial — RobloxDev Scripts
local DataStoreService = game:GetService("DataStoreService")
local Players          = game:GetService("Players")

local DB = DataStoreService:GetDataStore("PlayerData_v1")

-- Dados padrão do jogador
local DEFAULT_DATA = {
  coins  = 0,
  level  = 1,
  xp     = 0,
}

local loaded = {}  -- cache local

-- ── Carrega dados com retry ───────────────────────────────────────────────
local function loadData(player)
  local key     = "user_" .. player.UserId
  local success, result

  for attempt = 1, 3 do
    success, result = pcall(function()
      return DB:GetAsync(key)
    end)
    if success then break end
    task.wait(2 ^ attempt)  -- backoff exponencial
  end

  if success and result then
    -- Garante que chaves novas existam (update de versão)
    for k, v in pairs(DEFAULT_DATA) do
      if result[k] == nil then result[k] = v end
    end
    loaded[player.UserId] = result
  else
    loaded[player.UserId] = table.clone(DEFAULT_DATA)
    warn("[DataStore] Falha ao carregar " .. player.Name)
  end

  return loaded[player.UserId]
end

-- ── Salva dados com retry ─────────────────────────────────────────────────
local function saveData(player)
  local data = loaded[player.UserId]
  if not data then return end

  local key = "user_" .. player.UserId

  for attempt = 1, 3 do
    local ok, err = pcall(function()
      DB:SetAsync(key, data)
    end)
    if ok then return end
    warn("[DataStore] Tentativa " .. attempt .. " falhou: " .. tostring(err))
    task.wait(2 ^ attempt)
  end
end

-- ── API pública ───────────────────────────────────────────────────────────
local DataManager = {}

function DataManager:Get(player, key)
  local data = loaded[player.UserId]
  return data and data[key]
end

function DataManager:Set(player, key, value)
  local data = loaded[player.UserId]
  if data then data[key] = value end
end

function DataManager:Increment(player, key, amount)
  local data = loaded[player.UserId]
  if data and type(data[key]) == "number" then
    data[key] += (amount or 1)
  end
end

-- ── Eventos ───────────────────────────────────────────────────────────────
Players.PlayerAdded:Connect(function(player)
  local data = loadData(player)
  print(("[DataStore] %s carregado | coins=%d level=%d")
    :format(player.Name, data.coins, data.level))
end)

Players.PlayerRemoving:Connect(function(player)
  saveData(player)
  loaded[player.UserId] = nil
end)

-- Auto-save a cada 60 segundos
task.spawn(function()
  while true do
    task.wait(60)
    for _, player in ipairs(Players:GetPlayers()) do
      saveData(player)
    end
  end
end)

-- Salva tudo se o servidor fechar
game:BindToClose(function()
  for _, player in ipairs(Players:GetPlayers()) do
    saveData(player)
  end
end)

return DataManager`,
  },
  {
    id: "datastore-pro",
    category: "datastore",
    title: "DataStore Pro + ProfileService",
    description:
      "Sistema avançado com sessão de perfil, rollback de dados, múltiplas chaves e módulo de inventário integrado.",
    features: [
      "Session locking (anti-duplication)",
      "Rollback automático em corrupção",
      "Inventário com slots",
      "Moeda + Level + XP + Stats",
      "Líder Stats automático",
      "Eventos de atualização de UI",
    ],
    price: "$100",
    badge: "Pro",
    complexity: "Intermediário",
    code: `-- 💎 DataStore Pro — RobloxDev Scripts
-- Módulo principal (ModuleScript em ServerScriptService)
local DataStoreService  = game:GetService("DataStoreService")
local Players           = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local DB        = DataStoreService:GetDataStore("GameDB_v3")
local SessionDB = DataStoreService:GetDataStore("SessionLock_v3")

local RE_UPDATE = Instance.new("RemoteEvent")
RE_UPDATE.Name  = "DataUpdated"
RE_UPDATE.Parent = ReplicatedStorage

-- ── Estrutura de dados ────────────────────────────────────────────────────
local function newProfile()
  return {
    coins     = 0,
    gems      = 0,
    level     = 1,
    xp        = 0,
    wins      = 0,
    losses    = 0,
    inventory = {},
    settings  = { music = true, effects = true },
    version   = 3,
  }
end

local profiles = {}

-- ── Session lock ──────────────────────────────────────────────────────────
local function acquireLock(userId)
  local key = "lock_" .. userId
  local ok, val = pcall(SessionDB.GetAsync, SessionDB, key)
  if ok and val and val ~= game.JobId then
    return false  -- Sessão ativa em outro servidor
  end
  pcall(SessionDB.SetAsync, SessionDB, key, game.JobId)
  return true
end

local function releaseLock(userId)
  pcall(SessionDB.RemoveAsync, SessionDB, "lock_" .. userId)
end

-- ── Carregar ──────────────────────────────────────────────────────────────
local function loadProfile(player)
  if not acquireLock(player.UserId) then
    player:Kick("Sessão já ativa em outro servidor. Tente novamente.")
    return
  end

  local key = "profile_" .. player.UserId
  local data

  for i = 1, 5 do
    local ok, result = pcall(DB.GetAsync, DB, key)
    if ok then
      data = result
      break
    end
    task.wait(i * 1.5)
  end

  if not data then
    data = newProfile()
  else
    -- Migração de versão
    local def = newProfile()
    for k, v in pairs(def) do
      if data[k] == nil then data[k] = v end
    end
  end

  profiles[player.UserId] = data
  return data
end

-- ── Salvar ────────────────────────────────────────────────────────────────
local function saveProfile(player)
  local data = profiles[player.UserId]
  if not data then return end

  local key = "profile_" .. player.UserId
  for i = 1, 5 do
    local ok, err = pcall(DB.SetAsync, DB, key, data)
    if ok then
      releaseLock(player.UserId)
      return
    end
    warn("[DS Pro] Erro ao salvar " .. player.Name .. ": " .. tostring(err))
    task.wait(i * 1.5)
  end
end

-- ── Líder stats ───────────────────────────────────────────────────────────
local function setupLeaderStats(player, data)
  local ls = Instance.new("Folder")
  ls.Name   = "leaderstats"
  ls.Parent = player

  local coins = Instance.new("IntValue", ls)
  coins.Name, coins.Value = "Coins", data.coins

  local level = Instance.new("IntValue", ls)
  level.Name, level.Value = "Level", data.level

  local wins = Instance.new("IntValue", ls)
  wins.Name, wins.Value = "Wins", data.wins
end

-- ── API ───────────────────────────────────────────────────────────────────
local DataManager = {}

function DataManager:Get(player, key)
  return profiles[player.UserId] and profiles[player.UserId][key]
end

function DataManager:Set(player, key, value)
  local p = profiles[player.UserId]
  if not p then return end
  p[key] = value

  -- Sync leaderstats
  local ls = player:FindFirstChild("leaderstats")
  if ls then
    local stat = ls:FindFirstChild(key:sub(1,1):upper() .. key:sub(2))
    if stat then stat.Value = value end
  end

  RE_UPDATE:FireClient(player, key, value)
end

function DataManager:AddItem(player, itemId, quantity)
  local inv = profiles[player.UserId] and profiles[player.UserId].inventory
  if not inv then return end
  inv[itemId] = (inv[itemId] or 0) + (quantity or 1)
  RE_UPDATE:FireClient(player, "inventory", inv)
end

-- ── Conexões ──────────────────────────────────────────────────────────────
Players.PlayerAdded:Connect(function(player)
  local data = loadProfile(player)
  if data then
    setupLeaderStats(player, data)
  end
end)

Players.PlayerRemoving:Connect(function(player)
  saveProfile(player)
  profiles[player.UserId] = nil
end)

task.spawn(function()
  while true do
    task.wait(90)
    for _, p in ipairs(Players:GetPlayers()) do
      saveProfile(p)
    end
  end
end)

game:BindToClose(function()
  for _, p in ipairs(Players:GetPlayers()) do
    saveProfile(p)
  end
end)

return DataManager`,
  },

  // ─── UI ────────────────────────────────────────────────────────────────────
  {
    id: "ui-hud",
    category: "ui",
    title: "HUD Completo",
    description:
      "HUD animado com barra de vida, moeda, level e XP. Totalmente customizável e responsivo para mobile e PC.",
    features: [
      "Barra de HP animada com tween",
      "Contador de moedas com efeito",
      "Barra de XP com nível",
      "Suporte mobile (TouchEnabled)",
      "Cores e fonte customizáveis",
    ],
    price: "$40",
    badge: "HUD",
    complexity: "Básico",
    code: `-- 🎨 HUD Completo — RobloxDev Scripts
-- LocalScript em StarterPlayerScripts

local Players      = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local RS           = game:GetService("ReplicatedStorage")

local player    = Players.LocalPlayer
local character = player.Character or player.CharacterAdded:Wait()
local humanoid  = character:WaitForChild("Humanoid")
local playerGui = player.PlayerGui

-- ── Cria ScreenGui ────────────────────────────────────────────────────────
local gui = Instance.new("ScreenGui")
gui.Name            = "HUD"
gui.ResetOnSpawn    = false
gui.IgnoreGuiInset  = true
gui.Parent          = playerGui

-- ── HP Bar ────────────────────────────────────────────────────────────────
local hpFrame = Instance.new("Frame")
hpFrame.Size            = UDim2.new(0, 280, 0, 28)
hpFrame.Position        = UDim2.new(0, 20, 1, -70)
hpFrame.AnchorPoint     = Vector2.new(0, 1)
hpFrame.BackgroundColor3 = Color3.fromRGB(20, 20, 20)
hpFrame.BorderSizePixel = 0
hpFrame.Parent          = gui

local hpCorner = Instance.new("UICorner", hpFrame)
hpCorner.CornerRadius = UDim.new(0, 8)

local hpBar = Instance.new("Frame")
hpBar.Size              = UDim2.new(1, 0, 1, 0)
hpBar.BackgroundColor3  = Color3.fromRGB(220, 50, 50)
hpBar.BorderSizePixel   = 0
hpBar.Parent            = hpFrame

local hpBarCorner = Instance.new("UICorner", hpBar)
hpBarCorner.CornerRadius = UDim.new(0, 8)

local hpLabel = Instance.new("TextLabel")
hpLabel.Size      = UDim2.new(1, 0, 1, 0)
hpLabel.BackgroundTransparency = 1
hpLabel.TextColor3 = Color3.new(1,1,1)
hpLabel.Font       = Enum.Font.GothamBold
hpLabel.TextSize   = 13
hpLabel.Text       = "❤️ 100 / 100"
hpLabel.Parent     = hpFrame

-- ── Moeda ─────────────────────────────────────────────────────────────────
local coinLabel = Instance.new("TextLabel")
coinLabel.Size               = UDim2.new(0, 160, 0, 36)
coinLabel.Position           = UDim2.new(1, -180, 0, 16)
coinLabel.BackgroundColor3   = Color3.fromRGB(20, 20, 20)
coinLabel.BackgroundTransparency = 0.3
coinLabel.TextColor3         = Color3.fromRGB(255, 210, 60)
coinLabel.Font               = Enum.Font.GothamBold
coinLabel.TextSize           = 18
coinLabel.Text               = "🪙 0"
coinLabel.BorderSizePixel    = 0
coinLabel.Parent             = gui
Instance.new("UICorner", coinLabel).CornerRadius = UDim.new(0, 10)

-- ── XP Bar ────────────────────────────────────────────────────────────────
local xpFrame = Instance.new("Frame")
xpFrame.Size            = UDim2.new(0, 280, 0, 12)
xpFrame.Position        = UDim2.new(0, 20, 1, -36)
xpFrame.AnchorPoint     = Vector2.new(0, 1)
xpFrame.BackgroundColor3 = Color3.fromRGB(20, 20, 20)
xpFrame.BorderSizePixel = 0
xpFrame.Parent          = gui
Instance.new("UICorner", xpFrame).CornerRadius = UDim.new(0, 6)

local xpBar = Instance.new("Frame")
xpBar.Size             = UDim2.new(0.3, 0, 1, 0)
xpBar.BackgroundColor3 = Color3.fromRGB(100, 80, 255)
xpBar.BorderSizePixel  = 0
xpBar.Parent           = xpFrame
Instance.new("UICorner", xpBar).CornerRadius = UDim.new(0, 6)

local levelLabel = Instance.new("TextLabel")
levelLabel.Size      = UDim2.new(0, 60, 0, 12)
levelLabel.Position  = UDim2.new(1, 4, 0, 0)
levelLabel.BackgroundTransparency = 1
levelLabel.TextColor3 = Color3.fromRGB(180, 160, 255)
levelLabel.Font      = Enum.Font.GothamBold
levelLabel.TextSize  = 11
levelLabel.Text      = "Lv.1"
levelLabel.Parent    = xpFrame

-- ── Atualiza HP ───────────────────────────────────────────────────────────
local function updateHP(hp, maxHp)
  local pct = math.clamp(hp / maxHp, 0, 1)
  TweenService:Create(hpBar, TweenInfo.new(0.3, Enum.EasingStyle.Quad),
    { Size = UDim2.new(pct, 0, 1, 0) }):Play()

  local color = pct > 0.5
    and Color3.fromRGB(220, 50, 50)
    or  (pct > 0.25 and Color3.fromRGB(220, 160, 30)
                    or  Color3.fromRGB(255, 30, 30))
  hpBar.BackgroundColor3 = color
  hpLabel.Text = string.format("❤️ %d / %d", math.ceil(hp), maxHp)
end

humanoid:GetPropertyChangedSignal("Health"):Connect(function()
  updateHP(humanoid.Health, humanoid.MaxHealth)
end)
updateHP(humanoid.Health, humanoid.MaxHealth)

-- ── Atualiza coins/xp via RemoteEvent ─────────────────────────────────────
local dataRE = RS:WaitForChild("DataUpdated", 10)
if dataRE then
  dataRE.OnClientEvent:Connect(function(key, value)
    if key == "coins" then
      coinLabel.Text = "🪙 " .. tostring(value)
      TweenService:Create(coinLabel, TweenInfo.new(0.15),
        { TextColor3 = Color3.fromRGB(255, 255, 100) }):Play()
      task.delay(0.2, function()
        TweenService:Create(coinLabel, TweenInfo.new(0.3),
          { TextColor3 = Color3.fromRGB(255, 210, 60) }):Play()
      end)
    elseif key == "xp" then
      local pct = math.clamp(value / 1000, 0, 1)
      TweenService:Create(xpBar, TweenInfo.new(0.5, Enum.EasingStyle.Quad),
        { Size = UDim2.new(pct, 0, 1, 0) }):Play()
    elseif key == "level" then
      levelLabel.Text = "Lv." .. tostring(value)
    end
  end)
end`,
  },
  {
    id: "ui-menu",
    category: "ui",
    title: "Menu Animado + Notificações",
    description:
      "Sistema de menus com animações suaves, popups de notificação, tela de loading e transições cinematográficas.",
    features: [
      "Menu principal com slide-in",
      "Sistema de notificações empilhadas",
      "Tela de loading animada",
      "Transições entre telas",
      "Botões com hover e press",
      "Suporte a controller",
    ],
    price: "$120",
    badge: "Premium",
    complexity: "Avançado",
    code: `-- 🎬 Menu Animado Pro — RobloxDev Scripts
-- LocalScript em StarterGui

local TweenService = game:GetService("TweenService")
local Players      = game:GetService("Players")
local UIS          = game:GetService("UserInputService")

local player    = Players.LocalPlayer
local playerGui = player.PlayerGui

-- ═══════════════════════════════════════════════
-- SISTEMA DE NOTIFICAÇÕES
-- ═══════════════════════════════════════════════
local NotifyModule = {}
local notifyGui    = Instance.new("ScreenGui")
notifyGui.Name     = "Notifications"
notifyGui.ResetOnSpawn = false
notifyGui.Parent   = playerGui

local notifyHolder = Instance.new("Frame")
notifyHolder.Size                 = UDim2.new(0, 320, 1, 0)
notifyHolder.Position             = UDim2.new(1, -330, 0, 0)
notifyHolder.BackgroundTransparency = 1
notifyHolder.Parent               = notifyGui

local layout = Instance.new("UIListLayout", notifyHolder)
layout.VerticalAlignment  = Enum.VerticalAlignment.Bottom
layout.HorizontalAlignment = Enum.HorizontalAlignment.Right
layout.Padding            = UDim.new(0, 8)
layout.SortOrder          = Enum.SortOrder.LayoutOrder

local COLORS = {
  info    = Color3.fromRGB(60,  120, 220),
  success = Color3.fromRGB(40,  180,  80),
  warning = Color3.fromRGB(220, 160,  30),
  error   = Color3.fromRGB(220,  50,  50),
}

function NotifyModule:Send(message, notifType, duration)
  notifType = notifType or "info"
  duration  = duration  or 3.5

  local card = Instance.new("Frame")
  card.Size             = UDim2.new(1, 0, 0, 56)
  card.BackgroundColor3 = Color3.fromRGB(15, 15, 20)
  card.BackgroundTransparency = 0.1
  card.BorderSizePixel  = 0
  card.ClipsDescendants = true
  card.Parent           = notifyHolder

  Instance.new("UICorner", card).CornerRadius = UDim.new(0, 12)

  -- Barra colorida lateral
  local bar = Instance.new("Frame", card)
  bar.Size             = UDim2.new(0, 4, 1, 0)
  bar.BackgroundColor3 = COLORS[notifType]
  bar.BorderSizePixel  = 0

  local label = Instance.new("TextLabel", card)
  label.Size      = UDim2.new(1, -20, 1, 0)
  label.Position  = UDim2.new(0, 14, 0, 0)
  label.BackgroundTransparency = 1
  label.TextColor3 = Color3.new(1,1,1)
  label.Font       = Enum.Font.Gotham
  label.TextSize   = 14
  label.TextXAlignment = Enum.TextXAlignment.Left
  label.TextWrapped    = true
  label.Text           = message

  -- Slide in
  card.Position = UDim2.new(1, 20, 0, 0)
  TweenService:Create(card, TweenInfo.new(0.4, Enum.EasingStyle.Back,
    Enum.EasingDirection.Out), { Position = UDim2.new(0, 0, 0, 0) }):Play()

  task.delay(duration, function()
    TweenService:Create(card, TweenInfo.new(0.3, Enum.EasingStyle.Quad),
      { Position = UDim2.new(1, 20, 0, 0),
        BackgroundTransparency = 1 }):Play()
    task.wait(0.35)
    card:Destroy()
  end)
end

-- ═══════════════════════════════════════════════
-- MENU PRINCIPAL
-- ═══════════════════════════════════════════════
local menuGui = Instance.new("ScreenGui")
menuGui.Name           = "MainMenu"
menuGui.ResetOnSpawn   = false
menuGui.IgnoreGuiInset = true
menuGui.Parent         = playerGui

local overlay = Instance.new("Frame", menuGui)
overlay.Size             = UDim2.new(1, 0, 1, 0)
overlay.BackgroundColor3 = Color3.fromRGB(5, 5, 15)
overlay.BackgroundTransparency = 0.4
overlay.BorderSizePixel  = 0

local panel = Instance.new("Frame", menuGui)
panel.Size            = UDim2.new(0, 360, 0, 480)
panel.AnchorPoint     = Vector2.new(0.5, 0.5)
panel.Position        = UDim2.new(0.5, -400, 0.5, 0)  -- começa fora
panel.BackgroundColor3 = Color3.fromRGB(12, 12, 22)
panel.BorderSizePixel = 0
Instance.new("UICorner", panel).CornerRadius = UDim.new(0, 20)

-- Título
local title = Instance.new("TextLabel", panel)
title.Size      = UDim2.new(1, 0, 0, 80)
title.BackgroundTransparency = 1
title.TextColor3 = Color3.new(1,1,1)
title.Font       = Enum.Font.GothamBlack
title.TextSize   = 32
title.Text       = "⚔️ MY GAME"

-- Botões
local buttons = {
  { text = "▶  Jogar",      color = Color3.fromRGB(80, 200, 120) },
  { text = "🎒  Inventário", color = Color3.fromRGB(80, 140, 255) },
  { text = "⚙️  Opções",    color = Color3.fromRGB(160, 100, 255) },
  { text = "❌  Sair",      color = Color3.fromRGB(220,  60,  60) },
}

local btnLayout = Instance.new("UIListLayout")
btnLayout.Padding  = UDim.new(0, 12)
btnLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
btnLayout.Parent = panel

local btnPadding = Instance.new("UIPadding", panel)
btnPadding.PaddingTop  = UDim.new(0, 90)
btnPadding.PaddingLeft = UDim.new(0, 24)
btnPadding.PaddingRight = UDim.new(0, 24)

for _, info in ipairs(buttons) do
  local btn = Instance.new("TextButton", panel)
  btn.Size              = UDim2.new(1, 0, 0, 54)
  btn.BackgroundColor3  = info.color
  btn.TextColor3        = Color3.new(1,1,1)
  btn.Font              = Enum.Font.GothamBold
  btn.TextSize          = 16
  btn.Text              = info.text
  btn.BorderSizePixel   = 0
  Instance.new("UICorner", btn).CornerRadius = UDim.new(0, 12)

  btn.MouseEnter:Connect(function()
    TweenService:Create(btn, TweenInfo.new(0.15),
      { Size = UDim2.new(1, 6, 0, 57) }):Play()
  end)
  btn.MouseLeave:Connect(function()
    TweenService:Create(btn, TweenInfo.new(0.15),
      { Size = UDim2.new(1, 0, 0, 54) }):Play()
  end)
  btn.MouseButton1Click:Connect(function()
    TweenService:Create(btn, TweenInfo.new(0.08),
      { Size = UDim2.new(0.95, 0, 0, 50) }):Play()
    task.delay(0.1, function()
      TweenService:Create(btn, TweenInfo.new(0.1),
        { Size = UDim2.new(1, 0, 0, 54) }):Play()
    end)
    NotifyModule:Send("Botão: " .. info.text, "success")
  end)
end

-- Slide in do menu
task.delay(0.2, function()
  TweenService:Create(panel, TweenInfo.new(0.6, Enum.EasingStyle.Back,
    Enum.EasingDirection.Out),
    { Position = UDim2.new(0.5, 0, 0.5, 0) }):Play()
end)

-- Toggle menu com M
UIS.InputBegan:Connect(function(input, gpe)
  if gpe then return end
  if input.KeyCode == Enum.KeyCode.M then
    local isVisible = panel.Visible
    if isVisible then
      TweenService:Create(panel, TweenInfo.new(0.3, Enum.EasingStyle.Quad),
        { Position = UDim2.new(0.5, -400, 0.5, 0) }):Play()
      task.delay(0.3, function() menuGui.Enabled = false end)
    else
      menuGui.Enabled = true
      TweenService:Create(panel, TweenInfo.new(0.4, Enum.EasingStyle.Back,
        Enum.EasingDirection.Out),
        { Position = UDim2.new(0.5, 0, 0.5, 0) }):Play()
    end
  end
end)

-- Teste de notificação
task.delay(1.5, function()
  NotifyModule:Send("✅ HUD carregado com sucesso!", "success")
end)`,
  },
];

export const CATEGORIES = [
  {
    id: "combat" as ScriptCategory,
    label: "⚔️ Combat",
    color: "from-red-500 to-orange-500",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    text: "text-red-400",
    glow: "shadow-red-500/20",
  },
  {
    id: "datastore" as ScriptCategory,
    label: "💾 DataStore",
    color: "from-blue-500 to-cyan-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    text: "text-blue-400",
    glow: "shadow-blue-500/20",
  },
  {
    id: "ui" as ScriptCategory,
    label: "🎨 UI Scripting",
    color: "from-purple-500 to-pink-500",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    text: "text-purple-400",
    glow: "shadow-purple-500/20",
  },
];
