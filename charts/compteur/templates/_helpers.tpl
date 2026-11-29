{{/*
Fonctions réutilisables dans tous les templates du chart.
*/}}

{{/* Nom des ressources : le nom de la release, limité à 63 caractères. */}}
{{- define "compteur.nom" -}}
{{- .Release.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{/* Tag de l'image : la valeur image.tag, sinon appVersion du Chart.yaml. */}}
{{- define "compteur.tag" -}}
{{- .Values.image.tag | default .Chart.AppVersion -}}
{{- end -}}

{{/* Labels qui identifient les Pods (utilisés par le Service et le Deployment). */}}
{{- define "compteur.selecteur" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{/* Labels standards posés sur toutes les ressources. */}}
{{- define "compteur.labels" -}}
{{ include "compteur.selecteur" . }}
app.kubernetes.io/version: {{ include "compteur.tag" . | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
{{- end -}}
