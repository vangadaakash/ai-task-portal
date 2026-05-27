package com.futuretransformation.taskportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.futuretransformation.taskportal.dto.AiDescriptionResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiService {

    private static final Logger logger = LoggerFactory.getLogger(AiService.class);

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.gemini.apiKey:}")
    private String geminiApiKey;

    @Value("${app.gemini.apiUrl:}")
    private String geminiApiUrl;

    @Value("${app.gemini.model:gemini-3.5-flash}")
    private String geminiModel;

    private String getGeminiUrl() {
        if (geminiApiUrl != null && !geminiApiUrl.isBlank()) {
            return geminiApiUrl;
        }
        return String.format("https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent", geminiModel);
    }

    public AiDescriptionResponse generateTaskDetails(String title) {
        try {
            if (geminiApiKey == null || geminiApiKey.isBlank()) {
                logger.warn("Gemini API key is not configured. Falling back to local heuristic engine.");
                return generateHeuristicFallback(title);
            }

            String prompt = String.format(
                    "You are a smart AI project assistant. The user wants to create a task with the title: \"%s\". " +
                    "Please generate:\n" +
                    "1. A professional, highly-actionable, clear task description (2-3 sentences max).\n" +
                    "2. A suggested priority level. Must be strictly one of these values: \"LOW\", \"MEDIUM\", or \"HIGH\".\n" +
                    "3. An estimated completion effort (e.g. \"3 hours\", \"1 day\", \"5 hours\").\n\n" +
                    "Return ONLY a clean, valid JSON object with exactly three keys: \"description\", \"priority\", and \"estimatedEffort\". " +
                    "Do NOT wrap it in markdown code blocks like ```json ... ```. No extra text, just raw JSON.",
                    title
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Construct payload: {"contents": [{"parts": [{"text": "prompt"}]}]}
            Map<String, Object> textMap = new HashMap<>();
            textMap.put("text", prompt);

            Map<String, Object> partMap = new HashMap<>();
            partMap.put("parts", List.of(textMap));

            Map<String, Object> payload = new HashMap<>();
            payload.put("contents", List.of(partMap));

            String requestBody = objectMapper.writeValueAsString(payload);
            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            String urlWithKey = getGeminiUrl() + "?key=" + geminiApiKey;

            logger.info("Calling Gemini API to generate task details for title: {}", title);
            ResponseEntity<String> responseEntity = restTemplate.postForEntity(urlWithKey, entity, String.class);
            
            if (responseEntity.getStatusCode().is2xxSuccessful() && responseEntity.getBody() != null) {
                JsonNode rootNode = objectMapper.readTree(responseEntity.getBody());
                String responseText = rootNode
                        .path("candidates").get(0)
                        .path("content").path("parts").get(0)
                        .path("text").asText().trim();

                // Clean response text if AI wrapped it in markdown code block
                if (responseText.startsWith("```json")) {
                    responseText = responseText.substring(7);
                }
                if (responseText.endsWith("```")) {
                    responseText = responseText.substring(0, responseText.length() - 3);
                }
                responseText = responseText.trim();

                JsonNode aiData = objectMapper.readTree(responseText);
                
                String description = aiData.path("description").asText("Prepare and outline details for: " + title);
                String priority = aiData.path("priority").asText("MEDIUM").toUpperCase();
                String estimatedEffort = aiData.path("estimatedEffort").asText("2 hours");

                // Validate priority enum value
                if (!priority.equals("LOW") && !priority.equals("MEDIUM") && !priority.equals("HIGH")) {
                    priority = "MEDIUM";
                }

                logger.info("Successfully received Gemini generated task details: priority={}, effort={}", priority, estimatedEffort);
                return AiDescriptionResponse.builder()
                        .description(description)
                        .priority(priority)
                        .estimatedEffort(estimatedEffort)
                        .build();
            }

        } catch (Exception e) {
            logger.error("Gemini API call failed. Activating local rule-based heuristic fallback engine.", e);
        }

        // Return the graceful fallback
        return generateHeuristicFallback(title);
    }

    private AiDescriptionResponse generateHeuristicFallback(String title) {
        String lowerTitle = title.toLowerCase();
        
        String description;
        String priority;
        String estimatedEffort;

        if (lowerTitle.contains("presentation") || lowerTitle.contains("ppt") || lowerTitle.contains("slide") || lowerTitle.contains("client")) {
            description = String.format("Design and prepare slides for \"%s\". Compile all relevant details, metrics, and project outcomes. Review with stakeholders before presenting to the client.", title);
            priority = "HIGH";
            estimatedEffort = "4 hours";
        } else if (lowerTitle.contains("bug") || lowerTitle.contains("fix") || lowerTitle.contains("error") || lowerTitle.contains("issue") || lowerTitle.contains("crash")) {
            description = String.format("Investigate and resolve the technical error or bug reported in \"%s\". Review log files, debug locally, write a regression test, and deploy the hotfix to staging.", title);
            priority = "HIGH";
            estimatedEffort = "3 hours";
        } else if (lowerTitle.contains("deploy") || lowerTitle.contains("release") || lowerTitle.contains("prod") || lowerTitle.contains("build")) {
            description = String.format("Execute the deployment sequence for \"%s\". Check health markers, run integration smoke tests, back up the schema, and configure environment properties on the target instance.", title);
            priority = "HIGH";
            estimatedEffort = "2 hours";
        } else if (lowerTitle.contains("meeting") || lowerTitle.contains("discuss") || lowerTitle.contains("sync") || lowerTitle.contains("call")) {
            description = String.format("Participate in the discussion for \"%s\". Review the proposed agenda, prepare key talking points, draft follow-up items, and distribute minutes to team members.", title);
            priority = "MEDIUM";
            estimatedEffort = "1 hour";
        } else if (lowerTitle.contains("read") || lowerTitle.contains("study") || lowerTitle.contains("research") || lowerTitle.contains("learn")) {
            description = String.format("Conduct thorough research and literature review regarding \"%s\". Document crucial findings, highlight architectural constraints, and construct a knowledge base page.", title);
            priority = "MEDIUM";
            estimatedEffort = "6 hours";
        } else if (lowerTitle.contains("clean") || lowerTitle.contains("refactor") || lowerTitle.contains("format") || lowerTitle.contains("tidy")) {
            description = String.format("Refactor and optimize codebase modules associated with \"%s\". Improve naming conventions, clean up dead code, eliminate sonar security alerts, and run static code analysis.", title);
            priority = "LOW";
            estimatedEffort = "3 hours";
        } else {
            description = String.format("Establish requirements, identify deliverables, and coordinate next steps to successfully complete: %s. Document key checkpoints and update target milestone dates.", title);
            priority = "MEDIUM";
            estimatedEffort = "2 hours";
        }

        logger.info("Local heuristic fallback completed successfully: priority={}, effort={}", priority, estimatedEffort);
        return AiDescriptionResponse.builder()
                .description(description)
                .priority(priority)
                .estimatedEffort(estimatedEffort)
                .build();
    }
}
