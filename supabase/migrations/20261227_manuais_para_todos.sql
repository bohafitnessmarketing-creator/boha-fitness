-- Módulo Manuais liberado para todos os perfis (admin já vê tudo).
update public.boha_role_modules
   set modules = array_append(modules,'manuais'), updated_at = now()
 where not ('manuais' = any(modules));
