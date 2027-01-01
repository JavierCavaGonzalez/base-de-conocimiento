-- El título de cada página, como en javiercava.com: la primera parte en blanco y la segunda en cursiva dorada.
-- En los capítulos, el número va aparte. El texto del título no cambia: solo se reparte en trozos.

-- Finales que van en dorado cuando el título no trae «: » ni « · » que lo parta.
local finales = {
  "(y qué no lo es)?", "que ya trae Business Central", "y auditoría del agente", "y evaluar",
  "y el servidor MCP de Business Central", "dentro de AL", "de control", "y adopción",
  "capítulo a capítulo", "y su autor", "y versiones", "de fuentes", "de conocimiento",
}

local function partir(t)
  for _, sep in ipairs({ ": ", " · " }) do
    local i, j = t:find(sep, 1, true)
    if i then return t:sub(1, j - 1), t:sub(j + 1) end
  end
  for _, f in ipairs(finales) do
    if #t > #f and t:sub(-#f) == f then return t:sub(1, -#f - 2), f end
  end
  return t, nil
end


function Meta(m)
  if not quarto.doc.is_format("html") or not m.title then return nil end
  local t = pandoc.utils.stringify(m.title)
  if not m.pagetitle then m.pagetitle = t end
  local n, resto = t:match("^(%d+)%. (.+)$")
  local blanco, oro = partir(resto or t)
  local r = pandoc.Inlines({})
  if n then
    r:insert(pandoc.Span({ pandoc.Str(n) }, pandoc.Attr("", { "titulo-numero" })))
    r:insert(pandoc.Space())
  end
  r:extend({ pandoc.Str(blanco) })
  if oro then
    r:insert(pandoc.Space())
    r:insert(pandoc.Span({ pandoc.Str(oro) }, pandoc.Attr("", { "oro" })))
  end
  m.title = r
  return m
end
