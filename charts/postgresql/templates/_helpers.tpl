{{/* Nom des ressources : le nom de la release, limité à 63 caractères. */}}
{{- define "postgresql.nom" -}}
{{- .Release.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{/* Labels qui identifient le Pod PostgreSQL. */}}
{{- define "postgresql.selecteur" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{/* Labels standards posés sur toutes les ressources. */}}
{{- define "postgresql.labels" -}}
{{ include "postgresql.selecteur" . }}
app.kubernetes.io/version: {{ .Values.image.tag | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
{{- end -}}
