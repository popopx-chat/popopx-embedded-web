import type {
  CodeLang,
  ConfigPresetId,
  ExampleId,
  GuideId,
  QuickstartPathId,
} from "./types";
import { SDK_MANIFEST } from "./generated/sdk-manifest";

const PECS_VERSION = SDK_MANIFEST.sdk.version;
const P = SDK_MANIFEST.protocol;

export interface CodeFile {
  name: string;
  lang: CodeLang;
  code: string;
}

export const exampleFiles: Record<ExampleId, CodeFile[]> = {
  esp32: [
    {
      name: "main/idf_component.yml",
      lang: "yaml",
      code: "dependencies:\n  popopx/pecs:\n    path: ../components/popopx__pecs\n",
    },
    {
      name: "main/main.c",
      lang: "c",
      code: "/*\n * PECS thermostat reference - application entry.\n *\n * Boot order: NVS, bare-metal PAL (esp_random + esp_timer), device identity,\n * control loop task, signed-OTA policy, credential report, on-device Noise\n * session proof, D2D router on the UART1 bench link, UART0 console.\n *\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#include <stdint.h>\n\n#include \"esp_log.h\"\n#include \"esp_random.h\"\n#include \"esp_timer.h\"\n#include \"freertos/FreeRTOS.h\"\n#include \"freertos/task.h\"\n#include \"nvs_flash.h\"\n\n#include \"app_console.h\"\n#include \"app_identity.h\"\n#include \"app_ota.h\"\n#include \"link_uart.h\"\n#include \"popopx/pecs.h\"\n#include \"session_demo.h\"\n#include \"thermostat.h\"\n\nstatic const char *TAG = \"pecs-app\";\n\n/* Kept off the (small) app_main stack: routes + rx queue live inside. */\nstatic popopx_router g_router;\n\nstatic int pal_entropy(void *ctx, uint8_t *buf, size_t len)\n{\n    (void)ctx;\n    esp_fill_random(buf, len);\n    return 0;\n}\n\nstatic uint64_t pal_time_ms(void *ctx)\n{\n    (void)ctx;\n    return (uint64_t)(esp_timer_get_time() / 1000);\n}\n\nstatic void thermostat_task(void *arg)\n{\n    thermostat *t = (thermostat *)arg;\n\n    for (;;) {\n        thermostat_tick(t);\n        vTaskDelay(pdMS_TO_TICKS(500));\n    }\n}\n\nstatic esp_err_t nvs_bringup(void)\n{\n    esp_err_t err = nvs_flash_init();\n\n    if (err == ESP_ERR_NVS_NO_FREE_PAGES ||\n        err == ESP_ERR_NVS_NEW_VERSION_FOUND) {\n        ESP_ERROR_CHECK(nvs_flash_erase());\n        err = nvs_flash_init();\n    }\n    return err;\n}\n\nvoid app_main(void)\n{\n    popopx_identity id;\n    thermostat *t;\n    int rc;\n\n    ESP_LOGI(TAG, \"PECS thermostat reference, PECS v1.0\");\n\n    ESP_ERROR_CHECK(nvs_bringup());\n    popopx_pal_baremetal_set_entropy(pal_entropy, NULL);\n    popopx_pal_baremetal_set_time(pal_time_ms, NULL);\n    popopx_pal_set(popopx_pal_baremetal());\n\n    if (app_identity_init(&id) != ESP_OK) {\n        ESP_LOGE(TAG, \"identity bring-up failed\");\n        return;\n    }\n\n    t = thermostat_create();\n    if (!t) {\n        ESP_LOGE(TAG, \"thermostat bring-up failed\");\n        return;\n    }\n    if (xTaskCreate(thermostat_task, \"thermostat\", 4096, t, 5, NULL) != pdPASS)\n        ESP_LOGE(TAG, \"cannot start control loop\");\n\n    ESP_ERROR_CHECK(app_ota_init());\n    app_ota_status();\n    app_identity_report_credential(&id);\n\n    rc = pecs_bench_session(&id);\n    if (rc == 0)\n        ESP_LOGI(TAG, \"on-device Noise XX session proof: OK\");\n    else\n        ESP_LOGE(TAG, \"on-device Noise XX session proof failed at %d\", rc);\n\n    popopx_router_init(&g_router, popopx_node_id(id.pub));\n    if (link_uart_start(&g_router) != ESP_OK)\n        ESP_LOGW(TAG, \"bench link unavailable; console still works\");\n\n    app_console_start(&id, t);\n    ESP_LOGI(TAG, \"ready\");\n}\n",
    },
    {
      name: "main/app_identity.c",
      lang: "c",
      code: "/*\n * PECS thermostat reference - identity provisioning (NVS).\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#include <string.h>\n\n#include \"esp_log.h\"\n#include \"nvs.h\"\n#include \"nvs_flash.h\"\n\n#include \"app_identity.h\"\n\nstatic const char *TAG = \"pecs-identity\";\n#define PECS_NVS_NAMESPACE \"pecs\"\n\nesp_err_t app_identity_init(popopx_identity *id)\n{\n    nvs_handle_t h;\n    uint8_t seed[32];\n    size_t len = sizeof(seed);\n    esp_err_t err;\n\n    if (!id)\n        return ESP_ERR_INVALID_ARG;\n    err = nvs_open(PECS_NVS_NAMESPACE, NVS_READWRITE, &h);\n    if (err != ESP_OK)\n        return err;\n    err = nvs_get_blob(h, \"seed\", seed, &len);\n    if (err == ESP_ERR_NVS_NOT_FOUND) {\n        if (popopx_identity_generate(id) != POPOPX_OK) {\n            nvs_close(h);\n            return ESP_FAIL;\n        }\n        err = nvs_set_blob(h, \"seed\", id->seed, sizeof(id->seed));\n        if (err == ESP_OK)\n            err = nvs_commit(h);\n        if (err == ESP_OK)\n            ESP_LOGW(TAG, \"generated a fresh identity; device is not \"\n                          \"factory-provisioned\");\n    } else if (err == ESP_OK && len == sizeof(seed)) {\n        if (popopx_identity_from_seed(id, seed) != POPOPX_OK)\n            err = ESP_FAIL;\n    } else {\n        err = ESP_ERR_INVALID_SIZE;\n    }\n    popopx_wipe(seed, sizeof(seed));\n    nvs_close(h);\n    return err;\n}\n\nesp_err_t app_identity_load_credential(uint8_t *buf, size_t cap,\n                                       size_t *out_len, uint8_t issuer[32])\n{\n    nvs_handle_t h;\n    size_t len = cap;\n    size_t issuer_len = 32;\n    esp_err_t err;\n\n    if (!buf || !out_len || !issuer)\n        return ESP_ERR_INVALID_ARG;\n    err = nvs_open(PECS_NVS_NAMESPACE, NVS_READONLY, &h);\n    if (err != ESP_OK)\n        return err;\n    err = nvs_get_blob(h, \"cred\", buf, &len);\n    if (err == ESP_OK)\n        err = nvs_get_blob(h, \"issuer\", issuer, &issuer_len);\n    nvs_close(h);\n    if (err == ESP_OK && issuer_len != 32)\n        err = ESP_ERR_INVALID_SIZE;\n    if (err == ESP_OK)\n        *out_len = len;\n    return err;\n}\n\nvoid app_identity_report_credential(const popopx_identity *id)\n{\n    uint8_t buf[PECS_CRED_MAX_SIZE];\n    uint8_t issuer[32];\n    size_t len = 0;\n    popopx_credential cred;\n    int rc;\n\n    if (app_identity_load_credential(buf, sizeof(buf), &len, issuer) !=\n        ESP_OK) {\n        ESP_LOGW(TAG, \"no factory credential in NVS - running with the \"\n                      \"self-sovereign bootstrap identity only\");\n        return;\n    }\n    rc = popopx_credential_decode(&cred, buf, len);\n    if (rc != POPOPX_OK) {\n        ESP_LOGE(TAG, \"stored credential is malformed (%d)\", rc);\n        return;\n    }\n    if (memcmp(cred.subject, id->pub, 32) != 0) {\n        ESP_LOGE(TAG, \"stored credential belongs to another subject\");\n        return;\n    }\n    if (popopx_identity_verify(issuer, buf, len - PECS_ED25519_SIG_LEN,\n                               cred.signature) != POPOPX_OK) {\n        ESP_LOGE(TAG, \"stored credential signature does not verify against \"\n                      \"the pinned issuer\");\n        return;\n    }\n    ESP_LOGI(TAG, \"credential ok: caps=0x%04x window=%lld..%lld label=%.*s\",\n             (unsigned)cred.capabilities, (long long)cred.not_before,\n             (long long)cred.not_after, (int)cred.label_len,\n             (const char *)cred.label);\n    if (!popopx_credential_has_cap(&cred, PECS_CAP_MESSAGE))\n        ESP_LOGW(TAG, \"credential does not grant MESSAGE\");\n}\n",
    },
    {
      name: "main/link_uart.c",
      lang: "c",
      code: "/*\n * PECS thermostat reference - D2D bench link over UART1.\n *\n * Wire format: u16 LE length followed by the complete PECS D2D frame.\n * Frames are forwarded between the router and the UART byte stream\n * unchanged; encrypt/decrypt happens above this link.\n *\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#include <string.h>\n\n#include \"driver/uart.h\"\n#include \"esp_log.h\"\n#include \"freertos/FreeRTOS.h\"\n#include \"freertos/task.h\"\n\n#include \"link_uart.h\"\n\nstatic const char *TAG = \"pecs-link\";\n#define LINK_UART UART_NUM_1\n\nstatic popopx_router *g_router;\n\nstatic int uart_link_send(void *ctx, const uint8_t *frame, size_t len)\n{\n    uint8_t prefix[2];\n\n    (void)ctx;\n    if (len > PECS_MAX_FRAME_SIZE)\n        return -1;\n    prefix[0] = (uint8_t)(len & 0xff);\n    prefix[1] = (uint8_t)(len >> 8);\n    if (uart_write_bytes(LINK_UART, (const char *)prefix, 2) != 2)\n        return -1;\n    return uart_write_bytes(LINK_UART, (const char *)frame, len) == (int)len\n               ? 0\n               : -1;\n}\n\nstatic void link_rx_task(void *arg)\n{\n    uint8_t prefix[2];\n    uint8_t frame[PECS_MAX_FRAME_SIZE];\n    popopx_router *router = (popopx_router *)arg;\n\n    for (;;) {\n        int n = uart_read_bytes(LINK_UART, prefix, 2, portMAX_DELAY);\n        size_t len;\n        int rc;\n\n        if (n != 2)\n            continue;\n        len = (size_t)prefix[0] | ((size_t)prefix[1] << 8);\n        if (len < PECS_D2D_HEADER_SIZE || len > sizeof(frame)) {\n            ESP_LOGW(TAG, \"dropping malformed length %u\", (unsigned)len);\n            continue;\n        }\n        n = uart_read_bytes(LINK_UART, frame, len, portMAX_DELAY);\n        if (n != (int)len)\n            continue;\n        rc = popopx_router_handle(router, 0, frame, len);\n        if (rc != POPOPX_OK)\n            ESP_LOGD(TAG, \"router refused frame (%d)\", rc);\n    }\n}\n\nesp_err_t link_uart_start(popopx_router *router)\n{\n    const uart_config_t cfg = {\n        .baud_rate = 115200,\n        .data_bits = UART_DATA_8_BITS,\n        .parity = UART_PARITY_DISABLE,\n        .stop_bits = UART_STOP_BITS_1,\n        .flow_ctrl = UART_HW_FLOWCTRL_DISABLE,\n        .source_clk = UART_SCLK_DEFAULT,\n    };\n    esp_err_t err;\n\n    if (!router)\n        return ESP_ERR_INVALID_ARG;\n    g_router = router;\n    err = uart_driver_install(LINK_UART, 2048, 2048, 0, NULL, 0);\n    if (err != ESP_OK)\n        return err;\n    ESP_ERROR_CHECK(uart_param_config(LINK_UART, &cfg));\n    ESP_ERROR_CHECK(uart_set_pin(LINK_UART, CONFIG_APP_LINK_UART_TX,\n                                 CONFIG_APP_LINK_UART_RX, UART_PIN_NO_CHANGE,\n                                 UART_PIN_NO_CHANGE));\n    if (popopx_router_link_set(router, 0, uart_link_send, NULL) != POPOPX_OK)\n        return ESP_ERR_INVALID_STATE;\n    if (!xTaskCreate(link_rx_task, \"pecs_link\", 4096, router, 5, NULL))\n        return ESP_ERR_NO_MEM;\n    ESP_LOGI(TAG, \"D2D bench link on UART1 (tx=%d rx=%d, 115200)\",\n             CONFIG_APP_LINK_UART_TX, CONFIG_APP_LINK_UART_RX);\n    return ESP_OK;\n}\n",
    },
  ],
  stm32: [
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: "# PECS v1.0 - STM32 stand-alone cross-build (CMSIS only, no ST HAL).\n#\n#   cmake -S examples/stm32 -B build-f407 -DPECS_STM32_BOARD=f407\n#   cmake --build build-f407\n#   cmake -S examples/stm32 -B build-h563 -DPECS_STM32_BOARD=h563\n#   cmake --build build-h563\n#\n# CMSIS sources are pinned by scripts/fetch-cmsis.sh (third_party/cmsis);\n# override the location with -DPECS_CMSIS_ROOT=<path>.\n#\n# SPDX-License-Identifier: MIT\n# Copyright (c) 2026 POPOPX\ncmake_minimum_required(VERSION 3.20)\n\nif(NOT DEFINED CMAKE_TOOLCHAIN_FILE)\n    set(CMAKE_TOOLCHAIN_FILE\n        \"${CMAKE_CURRENT_LIST_DIR}/../../ports/stm32/cmake/arm-none-eabi.cmake\"\n        CACHE FILEPATH \"arm-none-eabi-gcc toolchain file\")\nendif()\n\nproject(pecs_stm32_demo C)\n\nset(PECS_STM32_BOARD \"f407\" CACHE STRING \"Target board: f407 or h563\")\nset(PECS_CMSIS_ROOT \"${CMAKE_CURRENT_LIST_DIR}/../../third_party/cmsis\"\n    CACHE PATH \"Directory populated by scripts/fetch-cmsis.sh\")\n\nset(PECS_ROOT \"${CMAKE_CURRENT_LIST_DIR}/../..\")\n\nif(PECS_STM32_BOARD STREQUAL \"f407\")\n    set(PECS_CPU_FLAGS -mcpu=cortex-m4 -mthumb -mfloat-abi=soft)\n    set(PECS_BOARD_DEFINE POPOPX_STM32_F4)\n    set(PECS_DEVICE_DEFINE STM32F407xx)\n    set(PECS_DEVICE_INCLUDE ${PECS_CMSIS_ROOT}/cmsis-device-f4/Include)\n    set(PECS_SYSTEM_SRC\n        ${PECS_CMSIS_ROOT}/cmsis-device-f4/Source/Templates/system_stm32f4xx.c)\n    set(PECS_LINKER_SCRIPT ${PECS_ROOT}/ports/stm32/linker/stm32f407vg.ld)\nelseif(PECS_STM32_BOARD STREQUAL \"h563\")\n    set(PECS_CPU_FLAGS -mcpu=cortex-m33 -mthumb -mfloat-abi=soft -mcmse)\n    set(PECS_BOARD_DEFINE POPOPX_STM32_H5)\n    set(PECS_DEVICE_DEFINE STM32H563xx)\n    set(PECS_DEVICE_INCLUDE ${PECS_CMSIS_ROOT}/cmsis-device-h5/Include)\n    set(PECS_SYSTEM_SRC\n        ${PECS_CMSIS_ROOT}/cmsis-device-h5/Source/Templates/system_stm32h5xx.c)\n    set(PECS_LINKER_SCRIPT ${PECS_ROOT}/ports/stm32/linker/stm32h563zi.ld)\nelse()\n    message(FATAL_ERROR \"PECS_STM32_BOARD must be f407 or h563 \"\n                        \"(got '${PECS_STM32_BOARD}')\")\nendif()\n\nif(NOT EXISTS \"${PECS_DEVICE_INCLUDE}\")\n    message(FATAL_ERROR\n        \"CMSIS device headers not found under ${PECS_CMSIS_ROOT}; \"\n        \"run scripts/fetch-cmsis.sh first\")\nendif()\n\nset(PECS_CORE_SRC\n    ${PECS_ROOT}/core/chacha20poly1305.c\n    ${PECS_ROOT}/core/credential.c\n    ${PECS_ROOT}/core/curve25519.c\n    ${PECS_ROOT}/core/d2d.c\n    ${PECS_ROOT}/core/ed25519.c\n    ${PECS_ROOT}/core/hmac.c\n    ${PECS_ROOT}/core/identity.c\n    ${PECS_ROOT}/core/ota.c\n    ${PECS_ROOT}/core/pairing.c\n    ${PECS_ROOT}/core/pal.c\n    ${PECS_ROOT}/core/popopx.c\n    ${PECS_ROOT}/core/replay.c\n    ${PECS_ROOT}/core/revocation.c\n    ${PECS_ROOT}/core/ringbuf.c\n    ${PECS_ROOT}/core/secure_storage.c\n    ${PECS_ROOT}/core/session.c\n    ${PECS_ROOT}/core/sha256.c\n    ${PECS_ROOT}/core/sha512.c\n    ${PECS_ROOT}/core/storage.c\n)\n\nadd_executable(pecs_stm32_demo\n    ${CMAKE_CURRENT_LIST_DIR}/main.c\n    ${PECS_ROOT}/ports/stm32/startup/startup.c\n    ${PECS_ROOT}/ports/stm32/board.c\n    ${PECS_ROOT}/ports/stm32/pal_stm32.c\n    ${PECS_SYSTEM_SRC}\n    ${PECS_CORE_SRC}\n)\nset_target_properties(pecs_stm32_demo PROPERTIES SUFFIX \".elf\")\n\ntarget_include_directories(pecs_stm32_demo PRIVATE\n    ${PECS_ROOT}/include\n    ${PECS_ROOT}/ports/stm32/include\n    ${PECS_CMSIS_ROOT}/CMSIS_6/CMSIS/Core/Include\n    ${PECS_DEVICE_INCLUDE}\n)\n\ntarget_compile_definitions(pecs_stm32_demo PRIVATE\n    ${PECS_BOARD_DEFINE}=1\n    ${PECS_DEVICE_DEFINE}\n)\n\ntarget_compile_options(pecs_stm32_demo PRIVATE\n    ${PECS_CPU_FLAGS}\n    -Os\n    -ffunction-sections\n    -fdata-sections\n    -fno-common\n    -Wall\n    -Wextra\n)\n\ntarget_link_options(pecs_stm32_demo PRIVATE\n    ${PECS_CPU_FLAGS}\n    -T${PECS_LINKER_SCRIPT}\n    -nostartfiles\n    -specs=nano.specs\n    -specs=nosys.specs\n    -Wl,--gc-sections\n    -Wl,-Map=${CMAKE_CURRENT_BINARY_DIR}/pecs_stm32_demo.map\n)\n\nadd_custom_command(TARGET pecs_stm32_demo POST_BUILD\n    COMMAND ${CMAKE_OBJCOPY} -O ihex\n            $<TARGET_FILE:pecs_stm32_demo> pecs_stm32_demo.hex\n    COMMAND ${CMAKE_OBJCOPY} -O binary\n            $<TARGET_FILE:pecs_stm32_demo> pecs_stm32_demo.bin\n    COMMAND ${CMAKE_SIZE} -B $<TARGET_FILE:pecs_stm32_demo>\n    COMMENT \"pecs_stm32_demo: hex/bin + size\"\n    VERBATIM\n)\n",
    },
    {
      name: "main.c",
      lang: "c",
      code: "/*\n * PECS v1.0 - STM32 commercial reference - standalone CMSIS demo.\n *\n * No CubeMX project, no ST HAL: the board layer (ports/stm32) clocks the\n * part at its reset default, brings up a 115200 console UART, the hardware\n * RNG and a 1 kHz SysTick, then this file runs the full PECS self-test:\n *\n *   identity generate -> self-issued credential (issue + verify) ->\n *   Noise XX m1..m3 with identity binding -> one sealed record each way.\n *\n * Output goes to the UART; the LED blinks while waiting. The application\n * never allocates: everything lives in fixed caller-owned structures.\n *\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#include <stdint.h>\n#include <string.h>\n\n#include \"popopx/pecs.h\"\n#include \"popopx_stm32.h\"\n\nstatic void out_str(const char *s)\n{\n    popopx_stm32_uart_write(s, strlen(s));\n}\n\nstatic void out_hex(const uint8_t *b, size_t n)\n{\n    static const char digits[] = \"0123456789abcdef\";\n    char line[65];\n    size_t i;\n\n    if (n > sizeof(line) / 2)\n        n = sizeof(line) / 2;\n    for (i = 0; i < n; i++) {\n        line[2 * i] = digits[b[i] >> 4];\n        line[2 * i + 1] = digits[b[i] & 0x0f];\n    }\n    line[2 * n] = '\\0';\n    out_str(line);\n}\n\nstatic void out_hex_u64(uint64_t v)\n{\n    char line[17];\n    int i;\n\n    for (i = 15; i >= 0; i--) {\n        line[i] = \"0123456789abcdef\"[v & 0x0fu];\n        v >>= 4;\n    }\n    line[16] = '\\0';\n    out_str(line);\n}\n\nstatic void out_dec(int v)\n{\n    char line[12];\n    int i = 11;\n    unsigned u = v < 0 ? (unsigned)(-v) : (unsigned)v;\n\n    line[i] = '\\0';\n    do {\n        line[--i] = (char)('0' + u % 10u);\n        u /= 10u;\n    } while (u);\n    if (v < 0)\n        line[--i] = '-';\n    out_str(&line[i]);\n}\n\nstatic void delay_ms(uint32_t ms)\n{\n    uint64_t start = popopx_stm32_millis();\n\n    while (popopx_stm32_millis() - start < ms)\n        ;\n}\n\nstatic void fail_loop(void)\n{\n    for (;;) {\n        popopx_stm32_led(1);\n        delay_ms(100);\n        popopx_stm32_led(0);\n        delay_ms(100);\n    }\n}\n\nstatic int bench_session(const popopx_identity *id)\n{\n    popopx_session ini, res;\n    uint8_t m[320], p[128], ct[64], pt[64], back[64];\n    uint8_t aad[4] = {0xa1, 0xb2, 0xc3, 0xd4};\n    uint8_t remote[32];\n    size_t l, pl, cl, bl;\n\n    if (popopx_session_init(&ini, POPOPX_ROLE_INITIATOR, id) != POPOPX_OK ||\n        popopx_session_init(&res, POPOPX_ROLE_RESPONDER, id) != POPOPX_OK)\n        return -1;\n    if (popopx_session_write(&ini, m, sizeof(m), NULL, 0, &l) != POPOPX_OK ||\n        popopx_session_read(&res, m, l, p, sizeof(p), &pl) != POPOPX_OK)\n        return -2;\n    if (popopx_session_write(&res, m, sizeof(m), NULL, 0, &l) != POPOPX_OK ||\n        popopx_session_read(&ini, m, l, p, sizeof(p), &pl) != POPOPX_OK)\n        return -3;\n    if (popopx_session_write(&ini, m, sizeof(m), NULL, 0, &l) != POPOPX_OK ||\n        popopx_session_read(&res, m, l, p, sizeof(p), &pl) != POPOPX_OK)\n        return -4;\n    if (popopx_session_write(&ini, m, sizeof(m), NULL, 0, &l) != POPOPX_OK ||\n        popopx_session_read(&res, m, l, p, sizeof(p), &pl) != POPOPX_OK)\n        return -5;\n    if (popopx_session_write(&res, m, sizeof(m), NULL, 0, &l) != POPOPX_OK ||\n        popopx_session_read(&ini, m, l, p, sizeof(p), &pl) != POPOPX_OK)\n        return -6;\n    if (popopx_session_remote_identity(&ini, remote) != POPOPX_OK ||\n        memcmp(remote, id->pub, 32) != 0)\n        return -7;\n    if (popopx_session_seal(&ini, aad, sizeof(aad), (const uint8_t *)\"temp\", 4,\n                            ct, sizeof(ct), &cl) != POPOPX_OK ||\n        popopx_session_open(&res, 0, aad, sizeof(aad), ct, cl, back,\n                            sizeof(back), &bl) != POPOPX_OK ||\n        bl != 4 || memcmp(back, \"temp\", 4) != 0)\n        return -8;\n    if (popopx_session_seal(&res, aad, sizeof(aad), (const uint8_t *)\"ok\", 2,\n                            ct, sizeof(ct), &cl) != POPOPX_OK ||\n        popopx_session_open(&ini, 0, aad, sizeof(aad), ct, cl, pt, sizeof(pt),\n                            &bl) != POPOPX_OK ||\n        bl != 2 || memcmp(pt, \"ok\", 2) != 0)\n        return -9;\n    popopx_session_wipe(&ini);\n    popopx_session_wipe(&res);\n    return 0;\n}\n\nint main(void)\n{\n    popopx_identity id;\n    popopx_credential cred, checked;\n    uint8_t cred_buf[PECS_CRED_MAX_SIZE];\n    size_t cred_len = 0;\n    int rc;\n\n    if (popopx_stm32_init() != 0)\n        fail_loop();\n    popopx_pal_set(popopx_pal_stm32());\n\n    out_str(\"\\r\\nPECS v1.0 on \");\n    out_str(popopx_stm32_name());\n    out_str(\"\\r\\n\");\n\n    rc = popopx_identity_generate(&id);\n    if (rc != POPOPX_OK) {\n        out_str(\"identity: entropy failure\\r\\n\");\n        fail_loop();\n    }\n    out_str(\"node_id=\");\n    out_hex_u64(popopx_node_id(id.pub));\n    out_str(\"\\r\\npublic=\");\n    out_hex(id.pub, 32);\n    out_str(\"\\r\\n\");\n\n    memset(&cred, 0, sizeof(cred));\n    memcpy(cred.subject, id.pub, 32);\n    cred.capabilities = PECS_CAP_MESSAGE | PECS_CAP_ROUTE;\n    cred.serial = 1;\n    cred.not_before = 0;\n    cred.not_after = 0; /* no wall clock on this board */\n    cred.label_len = 9;\n    memcpy(cred.label, \"stm32demo\", 9);\n    rc = popopx_credential_issue(&id, &cred, cred_buf, sizeof(cred_buf),\n                                 &cred_len);\n    if (rc == POPOPX_OK)\n        rc = popopx_credential_verify(&checked, cred_buf, cred_len, id.pub,\n                                      0);\n    out_str(\"self-credential: \");\n    out_str(rc == POPOPX_OK ? \"ok\" : \"FAIL\");\n    if (rc == POPOPX_OK) {\n        out_str(\" (\");\n        out_dec((int)cred_len);\n        out_str(\" bytes)\");\n    }\n    out_str(\"\\r\\n\");\n\n    rc = bench_session(&id);\n    out_str(\"session loopback: \");\n    out_str(rc == 0 ? \"ok\" : \"FAIL\");\n    if (rc != 0) {\n        out_str(\" (\");\n        out_dec(rc);\n        out_str(\")\");\n    }\n    out_str(\"\\r\\n\");\n\n    out_str(\"self-test done; heartbeat on\\r\\n\");\n    for (;;) {\n        popopx_stm32_led(1);\n        delay_ms(500);\n        popopx_stm32_led(0);\n        delay_ms(500);\n    }\n}\n",
    },
    {
      name: "ports/stm32/include/popopx_stm32.h",
      lang: "c",
      code: "/*\n * PECS v1.0 - STM32 board support interface (CMSIS, no ST HAL required).\n *\n * One implementation is built per family: STM32F407 (Cortex-M4) or\n * STM32H563 (Cortex-M33, secure-world build). The demo application only\n * talks to this interface plus the PECS core.\n *\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#ifndef POPOPX_STM32_H\n#define POPOPX_STM32_H\n\n#include <stddef.h>\n#include <stdint.h>\n\n#include \"popopx/pecs.h\"\n\n/* Clocks, console UART (115200 8N1), hardware RNG and SysTick (1 kHz tied\n * to SystemCoreClock). UART: F407 = USART2 PA2/PA3, H563 = USART3 PD8/PD9.\n * LED: F407 = PD12, H563 = PB0. Returns 0 on success. */\nint popopx_stm32_init(void);\n\n/* Hardware entropy (RNG peripheral). 0 and a full buffer on success. */\nint popopx_stm32_entropy(void *ctx, uint8_t *buf, size_t len);\n\n/* Monotonic milliseconds (SysTick, wrap-extended to 64 bits). */\nuint64_t popopx_stm32_millis(void);\n\n/* Blocking console write. */\nvoid popopx_stm32_uart_write(const char *s, size_t len);\n\nvoid popopx_stm32_led(int on);\n\nconst char *popopx_stm32_name(void);\n\n/* PAL vtable wired to the functions above. */\nconst popopx_pal *popopx_pal_stm32(void);\n\n#endif /* POPOPX_STM32_H */\n",
    },
  ],
  nordic: [
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: "# PECS v1.1 - nRF52840 (Zephyr) UART bench link example.\n# SPDX-License-Identifier: MIT\n# Copyright (c) 2026 POPOPX\ncmake_minimum_required(VERSION 3.20.0)\n\nfind_package(Zephyr REQUIRED HINTS $ENV{ZEPHYR_BASE})\nproject(pecs_nrf52 LANGUAGES C)\n\nset(PECS_ROOT ${CMAKE_CURRENT_SOURCE_DIR}/../..)\n\ntarget_sources(app PRIVATE\n    src/main.c\n\n    ${PECS_ROOT}/core/chacha20poly1305.c\n    ${PECS_ROOT}/core/credential.c\n    ${PECS_ROOT}/core/curve25519.c\n    ${PECS_ROOT}/core/d2d.c\n    ${PECS_ROOT}/core/ed25519.c\n    ${PECS_ROOT}/core/hmac.c\n    ${PECS_ROOT}/core/identity.c\n    ${PECS_ROOT}/core/ota.c\n    ${PECS_ROOT}/core/pairing.c\n    ${PECS_ROOT}/core/pal.c\n    ${PECS_ROOT}/core/popopx.c\n    ${PECS_ROOT}/core/replay.c\n    ${PECS_ROOT}/core/revocation.c\n    ${PECS_ROOT}/core/ringbuf.c\n    ${PECS_ROOT}/core/secure_storage.c\n    ${PECS_ROOT}/core/session.c\n    ${PECS_ROOT}/core/sha256.c\n    ${PECS_ROOT}/core/sha512.c\n    ${PECS_ROOT}/core/storage.c\n\n    ${PECS_ROOT}/pal/zephyr/pal_zephyr.c\n)\n\ntarget_include_directories(app PRIVATE ${PECS_ROOT}/include)\n",
    },
    {
      name: "prj.conf",
      lang: "ini",
      code: "# PECS v1.1 - nRF52840 example configuration.\nCONFIG_ENTROPY_GENERATOR=y\nCONFIG_MAIN_STACK_SIZE=8192\nCONFIG_SERIAL=y\n",
    },
    {
      name: "nrf52840dk_nrf52840.overlay",
      lang: "c",
      code: "/* PECS D2D bench link runs on UART1 (board default pin routing). */\n&uart1 {\n\tstatus = \"okay\";\n\tcurrent-speed = <115200>;\n};\n",
    },
    {
      name: "src/main.c",
      lang: "c",
      code: "/*\n * PECS v1.1 - nRF52840 (Zephyr) UART bench link.\n *\n * Brings up the high-level API with a RAM credential store and a polling\n * UART transport: 2-byte little-endian length prefix + one complete D2D\n * frame per packet. The board console (UART0) stays free for logging.\n *\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#include <string.h>\n\n#include <zephyr/device.h>\n#include <zephyr/drivers/uart.h>\n#include <zephyr/kernel.h>\n\n#include \"popopx/pecs_pal.h\"\n#include \"popopx/popopx.h\"\n\n#define LINK_UART DEVICE_DT_GET(DT_NODELABEL(uart1))\n\ntypedef struct uart_link {\n    const struct device *uart;\n    uint8_t hdr[2];\n    size_t hdr_len;\n    size_t need;\n    uint8_t frame[PECS_MAX_FRAME_SIZE];\n    size_t fill;\n} uart_link;\n\nstatic uart_link g_link;\nstatic popopx_transport g_tx;\nstatic popopx_memstore g_memstore;\nstatic popopx_storage g_storage;\nstatic popopx_identity g_identity;\nstatic popopx g_peers;\n\nstatic int uart_send(void *ctx, uint8_t link, const uint8_t *frame, size_t len)\n{\n    uart_link *u = (uart_link *)ctx;\n\n    (void)link;\n    if (len == 0 || len > PECS_MAX_FRAME_SIZE)\n        return -1;\n    uart_poll_out(u->uart, (uint8_t)(len & 0xff));\n    uart_poll_out(u->uart, (uint8_t)(len >> 8));\n    for (size_t i = 0; i < len; i++)\n        uart_poll_out(u->uart, frame[i]);\n    return 0;\n}\n\nstatic void rx_byte(uart_link *u, uint8_t b)\n{\n    if (u->hdr_len < 2) {\n        u->hdr[u->hdr_len++] = b;\n        if (u->hdr_len == 2) {\n            u->need = (size_t)u->hdr[0] | ((size_t)u->hdr[1] << 8);\n            u->fill = 0;\n            if (u->need == 0 || u->need > PECS_MAX_FRAME_SIZE)\n                u->hdr_len = 0; /* desync: wait for the next header */\n        }\n        return;\n    }\n    u->frame[u->fill++] = b;\n    if (u->fill == u->need) {\n        (void)popopx_transport_receive(&g_peers, 1, u->frame, u->fill);\n        u->hdr_len = 0;\n    }\n}\n\nstatic void uart_pump(void)\n{\n    uint8_t c;\n\n    while (uart_poll_in(g_link.uart, &c) == 0)\n        rx_byte(&g_link, c);\n}\n\nstatic void drain_events(void)\n{\n    popopx_event ev;\n\n    while (popopx_poll(&g_peers, &ev) == POPOPX_OK &&\n           ev.type != POPOPX_EVENT_NONE) {\n        switch (ev.type) {\n        case POPOPX_EVENT_PEER_UP:\n            printk(\"peer up: %016llx\\n\", (unsigned long long)ev.peer);\n            break;\n        case POPOPX_EVENT_PEER_DOWN:\n            printk(\"peer down: %016llx\\n\", (unsigned long long)ev.peer);\n            break;\n        case POPOPX_EVENT_MESSAGE:\n            printk(\"msg [%s] %u bytes\\n\", ev.topic,\n                   (unsigned)ev.payload_len);\n            break;\n        default:\n            break;\n        }\n    }\n}\n\nint main(void)\n{\n    popopx_config cfg;\n\n    if (!device_is_ready(LINK_UART)) {\n        printk(\"uart1 not ready\\n\");\n        return 0;\n    }\n    popopx_pal_set(popopx_pal_zephyr());\n    g_link.uart = LINK_UART;\n    g_tx.send = uart_send;\n    g_tx.ctx = &g_link;\n    popopx_memstore_init(&g_memstore, &g_storage);\n\n    if (popopx_identity_generate(&g_identity) != POPOPX_OK) {\n        printk(\"entropy failure\\n\");\n        return 0;\n    }\n    memset(&cfg, 0, sizeof(cfg));\n    cfg.identity = &g_identity;\n    cfg.transport = &g_tx;\n    cfg.storage = &g_storage;\n    cfg.policy_caps = PECS_CAP_MESSAGE;\n    cfg.link = 1;\n    if (popopx_init(&g_peers, &cfg) != POPOPX_OK) {\n        printk(\"popopx_init failed\\n\");\n        return 0;\n    }\n    (void)popopx_subscribe(&g_peers, \"demo\");\n    printk(\"pecs nrf52 demo: node %016llx\\n\",\n           (unsigned long long)popopx_node_id(g_identity.pub));\n\n    for (;;) {\n        uart_pump();\n        drain_events();\n        k_sleep(K_MSEC(10));\n    }\n}\n",
    },
  ],
  rp2040: [
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: "# PECS v1.1 - RP2040 UART bench link example.\n# SPDX-License-Identifier: MIT\n# Copyright (c) 2026 POPOPX\ncmake_minimum_required(VERSION 3.13)\n\nif(NOT PICO_SDK_PATH AND DEFINED ENV{PICO_SDK_PATH})\n  set(PICO_SDK_PATH \"$ENV{PICO_SDK_PATH}\")\nendif()\nif(NOT PICO_SDK_PATH)\n  message(FATAL_ERROR \"PICO_SDK_PATH is not set; pass -DPICO_SDK_PATH=... or export it\")\nendif()\n\ninclude(\"${PICO_SDK_PATH}/external/pico_sdk_import.cmake\")\n\nproject(pecs_rp2040 LANGUAGES C CXX ASM)\n\nset(CMAKE_C_STANDARD 11)\nset(CMAKE_C_STANDARD_REQUIRED ON)\n\npico_sdk_init()\n\nset(PECS_ROOT ${CMAKE_CURRENT_SOURCE_DIR}/../..)\n\nadd_executable(pecs_rp2040\n    src/main.c\n\n    ${PECS_ROOT}/core/chacha20poly1305.c\n    ${PECS_ROOT}/core/credential.c\n    ${PECS_ROOT}/core/curve25519.c\n    ${PECS_ROOT}/core/d2d.c\n    ${PECS_ROOT}/core/ed25519.c\n    ${PECS_ROOT}/core/hmac.c\n    ${PECS_ROOT}/core/identity.c\n    ${PECS_ROOT}/core/ota.c\n    ${PECS_ROOT}/core/pairing.c\n    ${PECS_ROOT}/core/pal.c\n    ${PECS_ROOT}/core/popopx.c\n    ${PECS_ROOT}/core/replay.c\n    ${PECS_ROOT}/core/revocation.c\n    ${PECS_ROOT}/core/ringbuf.c\n    ${PECS_ROOT}/core/secure_storage.c\n    ${PECS_ROOT}/core/session.c\n    ${PECS_ROOT}/core/sha256.c\n    ${PECS_ROOT}/core/sha512.c\n    ${PECS_ROOT}/core/storage.c\n\n    ${PECS_ROOT}/pal/baremetal/pal_baremetal.c\n)\n\ntarget_include_directories(pecs_rp2040 PRIVATE ${PECS_ROOT}/include)\ntarget_link_libraries(pecs_rp2040 pico_stdlib hardware_uart hardware_gpio)\n\n# Console on UART0, D2D bench link on UART1 (GP4 TX / GP5 RX).\npico_enable_stdio_usb(pecs_rp2040 0)\npico_enable_stdio_uart(pecs_rp2040 1)\npico_add_extra_outputs(pecs_rp2040)\n",
    },
    {
      name: "src/main.c",
      lang: "c",
      code: "/*\n * PECS v1.1 - RP2040 UART bench link.\n *\n * High-level API on the bare-metal PAL: hardware RNG for entropy, the 64-bit\n * microsecond timer for ticks, a RAM credential store, and a UART1 transport\n * (2-byte little-endian length + one complete D2D frame per packet).\n * Console output goes over UART0; the link uses UART1 (GP4/GP5).\n *\n * SPDX-License-Identifier: MIT\n * Copyright (c) 2026 POPOPX\n */\n#include <stdio.h>\n#include <string.h>\n\n#include \"hardware/gpio.h\"\n#include \"hardware/uart.h\"\n#include \"pico/rand.h\"\n#include \"pico/stdlib.h\"\n\n#include \"popopx/pecs_pal.h\"\n#include \"popopx/popopx.h\"\n\n#define LINK_UART uart1\n#define LINK_TX_PIN 4\n#define LINK_RX_PIN 5\n\ntypedef struct uart_link {\n    uint8_t hdr[2];\n    size_t hdr_len;\n    size_t need;\n    uint8_t frame[PECS_MAX_FRAME_SIZE];\n    size_t fill;\n} uart_link;\n\nstatic uart_link g_link;\nstatic popopx_transport g_tx;\nstatic popopx_memstore g_memstore;\nstatic popopx_storage g_storage;\nstatic popopx_identity g_identity;\nstatic popopx g_peers;\n\nstatic int uart_send(void *ctx, uint8_t link, const uint8_t *frame, size_t len)\n{\n    (void)ctx;\n    (void)link;\n    if (len == 0 || len > PECS_MAX_FRAME_SIZE)\n        return -1;\n    uart_putc_raw(LINK_UART, (char)(len & 0xff));\n    uart_putc_raw(LINK_UART, (char)(len >> 8));\n    uart_write_blocking(LINK_UART, frame, len);\n    return 0;\n}\n\nstatic void rx_byte(uart_link *u, uint8_t b)\n{\n    if (u->hdr_len < 2) {\n        u->hdr[u->hdr_len++] = b;\n        if (u->hdr_len == 2) {\n            u->need = (size_t)u->hdr[0] | ((size_t)u->hdr[1] << 8);\n            u->fill = 0;\n            if (u->need == 0 || u->need > PECS_MAX_FRAME_SIZE)\n                u->hdr_len = 0; /* desync: wait for the next header */\n        }\n        return;\n    }\n    u->frame[u->fill++] = b;\n    if (u->fill == u->need) {\n        (void)popopx_transport_receive(&g_peers, 1, u->frame, u->fill);\n        u->hdr_len = 0;\n    }\n}\n\nstatic void uart_pump(void)\n{\n    while (uart_is_readable(LINK_UART))\n        rx_byte(&g_link, (uint8_t)uart_getc(LINK_UART));\n}\n\nstatic int rp_entropy(void *ctx, uint8_t *buf, size_t len)\n{\n    (void)ctx;\n    while (len) {\n        uint32_t v = get_rand_32();\n        size_t n = len < sizeof(v) ? len : sizeof(v);\n\n        memcpy(buf, &v, n);\n        buf += n;\n        len -= n;\n    }\n    return 0;\n}\n\nstatic uint64_t rp_time_ms(void *ctx)\n{\n    (void)ctx;\n    return time_us_64() / 1000u;\n}\n\nstatic void drain_events(void)\n{\n    popopx_event ev;\n\n    while (popopx_poll(&g_peers, &ev) == POPOPX_OK &&\n           ev.type != POPOPX_EVENT_NONE) {\n        switch (ev.type) {\n        case POPOPX_EVENT_PEER_UP:\n            printf(\"peer up: %016llx\\n\", (unsigned long long)ev.peer);\n            break;\n        case POPOPX_EVENT_PEER_DOWN:\n            printf(\"peer down: %016llx\\n\", (unsigned long long)ev.peer);\n            break;\n        case POPOPX_EVENT_MESSAGE:\n            printf(\"msg [%s] %u bytes\\n\", ev.topic,\n                   (unsigned)ev.payload_len);\n            break;\n        default:\n            break;\n        }\n    }\n}\n\nint main(void)\n{\n    popopx_config cfg;\n\n    stdio_init_all();\n    popopx_pal_baremetal_set_entropy(rp_entropy, NULL);\n    popopx_pal_baremetal_set_time(rp_time_ms, NULL);\n    popopx_pal_set(popopx_pal_baremetal());\n\n    uart_init(LINK_UART, 115200);\n    gpio_set_function(LINK_TX_PIN, GPIO_FUNC_UART);\n    gpio_set_function(LINK_RX_PIN, GPIO_FUNC_UART);\n\n    g_tx.send = uart_send;\n    g_tx.ctx = &g_link;\n    popopx_memstore_init(&g_memstore, &g_storage);\n\n    if (popopx_identity_generate(&g_identity) != POPOPX_OK) {\n        printf(\"entropy failure\\n\");\n        return 0;\n    }\n    memset(&cfg, 0, sizeof(cfg));\n    cfg.identity = &g_identity;\n    cfg.transport = &g_tx;\n    cfg.storage = &g_storage;\n    cfg.policy_caps = PECS_CAP_MESSAGE;\n    cfg.link = 1;\n    if (popopx_init(&g_peers, &cfg) != POPOPX_OK) {\n        printf(\"popopx_init failed\\n\");\n        return 0;\n    }\n    (void)popopx_subscribe(&g_peers, \"demo\");\n    printf(\"pecs rp2040 demo: node %016llx\\n\",\n           (unsigned long long)popopx_node_id(g_identity.pub));\n\n    for (;;) {\n        uart_pump();\n        drain_events();\n        sleep_ms(10);\n    }\n}\n",
    },
  ],
  d2d: [
    {
      name: "d2d_tx.c",
      lang: "c",
      code: `#include <string.h>

#include "popopx/pecs.h"

/* A link that can carry one complete frame (BLE GATT, UART, CAN, ...). */
static int link_send(void *ctx, const uint8_t *frame, size_t len);

int send_temperature(popopx_session *session, popopx_router *router,
                     uint64_t self, uint64_t peer, int32_t millicelsius)
{
    uint8_t plain[8], ct[PECS_MAX_ENCRYPTED_PAYLOAD];
    uint8_t hdr[PECS_D2D_HEADER_SIZE], frame[PECS_MAX_FRAME_SIZE];
    popopx_d2d_frame f = {
        .type = PECS_FRAME_DATA,
        .flags = PECS_FRAME_FLAG_ENCRYPTED,
        .ttl = PECS_MAX_TTL,
        .src = self,
        .dst = peer,
        .seq = popopx_session_next_tx_seq(session),
    };
    size_t ct_len = 0, flen = 0;

    memcpy(plain, &millicelsius, sizeof(plain));
    if (popopx_d2d_header_write(hdr, &f) != PECS_D2D_HEADER_SIZE)
        return POPOPX_ERR_ARG;
    hdr[5] = 0;                    /* TTL byte is AAD-zeroed on both ends */

    if (popopx_session_seal(session, hdr, sizeof(hdr), plain, sizeof(plain),
                            ct, sizeof(ct), &ct_len) != POPOPX_OK)
        return POPOPX_ERR_CRYPTO;

    f.payload = ct;
    f.payload_len = (uint16_t)ct_len;
    flen = popopx_d2d_header_write(frame, &f);
    memcpy(frame + flen, ct, ct_len);
    flen += ct_len;

    /* Local injection: the router applies TTL + routes and calls link_send. */
    return popopx_router_handle(router, -1, frame, flen);
}
`,
    },
    {
      name: "d2d_rx.c",
      lang: "c",
      code: `#include <string.h>

#include "popopx/pecs.h"

int receive_temperature(popopx_router *router, popopx_session *session,
                        int32_t *millicelsius)
{
    uint8_t frame[PECS_MAX_FRAME_SIZE], aad[PECS_D2D_HEADER_SIZE];
    uint8_t plain[PECS_MAX_ENCRYPTED_PAYLOAD];
    popopx_d2d_frame f;
    size_t flen = 0, plen = 0;

    if (popopx_router_poll(router, frame, sizeof(frame), &flen) != POPOPX_OK)
        return POPOPX_ERR_EMPTY;
    if (popopx_d2d_parse(&f, frame, flen) != POPOPX_OK)
        return POPOPX_ERR_ARG;
    if (f.type != PECS_FRAME_DATA ||
        !(f.flags & PECS_FRAME_FLAG_ENCRYPTED))
        return POPOPX_ERR_ARG;

    memcpy(aad, frame, sizeof(aad));
    aad[5] = 0;
    if (popopx_session_open(session, f.seq, aad, sizeof(aad), f.payload,
                            f.payload_len, plain, sizeof(plain),
                            &plen) != POPOPX_OK)
        return POPOPX_ERR_AUTH;
    if (plen != sizeof(*millicelsius))
        return POPOPX_ERR_ARG;

    memcpy(millicelsius, plain, sizeof(*millicelsius));
    return POPOPX_OK;
}
`,
    },
  ],
};

export const quickstartSteps: { id: string; code: string; lang: CodeLang; file: string }[] = [
  {
    id: "init",
    file: "node.c",
    lang: "c",
    code: `#include "popopx/popopx.h"

static popopx_identity id;
static popopx h;

int node_start(const popopx_transport *transport, popopx_storage *storage,
               const uint8_t issuer_pub[32])
{
    popopx_pal_set(popopx_pal_posix());

    if (popopx_identity_generate(&id) != POPOPX_OK)
        return -1;

    popopx_config cfg = {
        .identity = &id,
        .transport = transport,
        .storage = storage,
        .trust_anchor = issuer_pub,
        .policy_caps = PECS_CAP_MESSAGE,
        .crl_max_age_s = 7 * 24 * 3600,
        .fail_closed = 1,
        .link = 0,
    };
    return popopx_init(&h, &cfg);
}
`,
  },
  {
    id: "pair",
    file: "pair.c",
    lang: "c",
    code: `/* First boot only: publish popopx://pair?... and receive popopx://cred?... */
static int qr_publish(void *ctx, const char *uri);
static int qr_receive(void *ctx, char *uri, size_t cap, uint32_t timeout_ms);

static const popopx_pair_bearer qr = {
    .publish = qr_publish,
    .receive = qr_receive,
};

int node_pair(void)
{
    /* Verifies the credential against the pinned issuer, checks the
       subject key binding, then persists it under PECS_STORE_KEY_PAIR. */
    return popopx_pair(&h, &qr, 120000);
}
`,
  },
  {
    id: "connect",
    file: "connect.c",
    lang: "c",
    code: `static const uint8_t peer_pub[32] = {
    /* Ed25519 public key of the phone or the sibling device */
};

int node_connect(void)
{
    /* Drives Noise XX (32 / 80 / 48-byte messages), the 97-byte identity
       bind, then exchanges and verifies the PC credential in both
       directions. NULL reuses the credential learned by popopx_pair(). */
    return popopx_connect(&h, peer_pub, NULL, 0);
}
`,
  },
  {
    id: "publish",
    file: "app.c",
    lang: "c",
    code: `int app_publish(void)
{
    const char payload[] = "on";   /* topic header is inside the ciphertext */
    return popopx_publish(&h, "lamp", payload, sizeof(payload) - 1);
}

int app_subscribe(void)
{
    return popopx_subscribe(&h, "lamp");
}
`,
  },
  {
    id: "poll",
    file: "loop.c",
    lang: "c",
    code: `void app_loop(void)
{
    popopx_event ev;

    for (;;) {
        if (popopx_poll(&h, &ev) != POPOPX_OK) {
            /* transport / CRL / session failure */
            break;
        }
        switch (ev.type) {
        case POPOPX_EVENT_PEER_UP:
            break;               /* ev.peer, ev.peer_pub */
        case POPOPX_EVENT_MESSAGE:
            handle(ev.topic, ev.payload, ev.payload_len);
            break;               /* payload valid until the next poll */
        case POPOPX_EVENT_PEER_DOWN:
        case POPOPX_EVENT_NONE:
        default:
            break;
        }
    }
}
`,
  },
];

export const guideFiles: Record<GuideId, CodeFile[]> = {
  espidf: [
    {
      name: "idf_component.yml",
      lang: "yaml",
      code: `dependencies:
  idf: ">=5.3"
  popopx/pecs:
    path: ../popopx-embedded
`,
    },
    {
      name: "build.sh",
      lang: "bash",
      code: `idf.py set-target esp32s3
idf.py menuconfig      # Component config -> PECS
idf.py build flash monitor
`,
    },
  ],
  stm32: [
    {
      name: "build.sh",
      lang: "bash",
      code: `scripts/fetch-cmsis.sh
cmake -S examples/stm32 -B build-h563 -DPECS_STM32_BOARD=h563
cmake --build build-h563
`,
    },
    {
      name: "main.c",
      lang: "c",
      code: `#include "popopx/pecs.h"
#include "popopx_stm32.h"

int main(void)
{
    popopx_pal_set(popopx_pal_stm32());
    popopx_identity id;
    return popopx_identity_generate(&id) == POPOPX_OK ? 0 : -1;
}
`,
    },
  ],
  zephyr: [
    {
      name: "CMakeLists.txt",
      lang: "cmake",
      code: `cmake_minimum_required(VERSION 3.20)
find_package(Zephyr REQUIRED HINTS $ENV{ZEPHYR_BASE})
project(pecs_node)

add_subdirectory(third_party/popopx-embedded popopx)
target_include_directories(app PRIVATE
    third_party/popopx-embedded/include)
target_link_libraries(app PRIVATE pecs pecs_pal_zephyr)
`,
    },
    {
      name: "prj.conf",
      lang: "ini",
      code: `CONFIG_ENTROPY_GENERATOR=y
CONFIG_MAIN_STACK_SIZE=4096
`,
    },
    {
      name: "build.sh",
      lang: "bash",
      code: `west build -b nrf52840dk/nrf52840
west flash
`,
    },
  ],
};

export const quickstartPathFiles: Record<QuickstartPathId, CodeFile[]> = {
  a: [
    {
      name: "main/idf_component.yml",
      lang: "yaml",
      code: `dependencies:
  idf: ">=5.3"
  popopx/pecs:
    path: ../../            # the popopx-embedded checkout
`,
    },
    {
      name: "build.sh",
      lang: "bash",
      code: `# ESP-IDF v5.4+ on PATH (. $IDF_PATH/export.sh)
idf.py set-target esp32s3
idf.py build
idf.py -p /dev/ttyUSB0 flash monitor
`,
    },
    {
      name: "main/main.c",
      lang: "c",
      code: `/*
 * PECS v${PECS_VERSION} - Path A: complete ESP32-S3 firmware, two contexts on one chip.
 *
 * Each popopx handle gets a loopback transport that injects whole D2D frames
 * into the other. The serial log ends with "[PECS] session established" once
 * both sides reach PEER_UP. Replace a_send/b_send with a UART or BLE link to
 * talk to real hardware; nothing else changes.
 *
 * SPDX-License-Identifier: MIT
 */
#include <string.h>

#include "esp_log.h"
#include "esp_random.h"
#include "esp_timer.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "popopx/pecs_pal.h"
#include "popopx/popopx.h"

#define TAG "PECS"

static popopx g_a, g_b;
static popopx_identity g_id_a, g_id_b;

static int a_send(void *ctx, uint8_t link, const uint8_t *frame, size_t len)
{
    (void)ctx;
    return popopx_transport_receive(&g_b, link, frame, len);
}

static int b_send(void *ctx, uint8_t link, const uint8_t *frame, size_t len)
{
    (void)ctx;
    return popopx_transport_receive(&g_a, link, frame, len);
}

static int pal_random(void *ctx, uint8_t *buf, size_t len)
{
    (void)ctx;
    esp_fill_random(buf, len);
    return 0;
}

static uint64_t pal_time_ms(void *ctx)
{
    (void)ctx;
    return (uint64_t)(esp_timer_get_time() / 1000);
}

static void identity_from_nvs(popopx_identity *id, const char *key)
{
    nvs_handle_t h;
    uint8_t seed[32];
    size_t len = sizeof(seed);

    ESP_ERROR_CHECK(nvs_open("pecs", NVS_READWRITE, &h));
    if (nvs_get_blob(h, key, seed, &len) != ESP_OK) {
        esp_fill_random(seed, sizeof(seed));
        ESP_ERROR_CHECK(nvs_set_blob(h, key, seed, sizeof(seed)));
        ESP_ERROR_CHECK(nvs_commit(h));
    }
    nvs_close(h);
    ESP_ERROR_CHECK(popopx_identity_from_seed(id, seed));
    memset(seed, 0, sizeof(seed));
}

static size_t issue_self_credential(const popopx_identity *id, uint8_t *buf,
                                    size_t cap)
{
    popopx_credential cred;
    size_t len = 0;

    memset(&cred, 0, sizeof(cred));
    memcpy(cred.subject, id->pub, sizeof(cred.subject));
    cred.capabilities = PECS_CAP_MESSAGE;
    cred.serial = 1;
    cred.label_len = 6;
    memcpy(cred.label, "path-a", 6);
    if (popopx_credential_issue(id, &cred, buf, cap, &len) != POPOPX_OK)
        return 0;
    return len;
}

static int bring_up(popopx *h, popopx_identity *id, const uint8_t anchor[32],
                    const popopx_transport *tx)
{
    popopx_config cfg = {0};

    cfg.identity = id;
    cfg.transport = tx;
    cfg.trust_anchor = anchor;
    cfg.policy_caps = PECS_CAP_MESSAGE;
    cfg.link = 0;
    return popopx_init(h, &cfg);
}

void app_main(void)
{
    static popopx_transport tx_a, tx_b;
    uint8_t cred_a[PECS_CRED_MAX_SIZE], cred_b[PECS_CRED_MAX_SIZE];
    size_t cred_a_len, cred_b_len;
    popopx_event ev;
    int up = 0;

    ESP_ERROR_CHECK(nvs_flash_init());
    popopx_pal_baremetal_set_entropy(pal_random, NULL);
    popopx_pal_baremetal_set_time(pal_time_ms, NULL);
    popopx_pal_set(popopx_pal_baremetal());

    identity_from_nvs(&g_id_a, "seed_a");
    identity_from_nvs(&g_id_b, "seed_b");
    tx_a.send = a_send;
    tx_b.send = b_send;

    /* Both credentials are self-issued on first boot, the narrow bootstrap
       case: each side pins the other key as its trust anchor. */
    cred_a_len = issue_self_credential(&g_id_a, cred_a, sizeof(cred_a));
    cred_b_len = issue_self_credential(&g_id_b, cred_b, sizeof(cred_b));
    if (!cred_a_len || !cred_b_len ||
        bring_up(&g_a, &g_id_a, g_id_b.pub, &tx_a) != POPOPX_OK ||
        bring_up(&g_b, &g_id_b, g_id_a.pub, &tx_b) != POPOPX_OK) {
        ESP_LOGE(TAG, "[PECS] bring-up failed");
        return;
    }
    ESP_LOGI(TAG, "[PECS] identity ready on %016llx",
             (unsigned long long)popopx_node_id(g_id_a.pub));

    if (popopx_connect(&g_a, g_id_b.pub, cred_a, cred_a_len) != POPOPX_OK ||
        popopx_connect(&g_b, g_id_a.pub, cred_b, cred_b_len) != POPOPX_OK) {
        ESP_LOGE(TAG, "[PECS] connect failed");
        return;
    }

    for (int i = 0; i < 200 && up != 3; i++) {
        (void)popopx_poll(&g_a, &ev);
        if (ev.type == POPOPX_EVENT_PEER_UP)
            up |= 1;
        (void)popopx_poll(&g_b, &ev);
        if (ev.type == POPOPX_EVENT_PEER_UP)
            up |= 2;
    }
    if (up != 3) {
        ESP_LOGE(TAG, "[PECS] handshake timed out");
        return;
    }
    ESP_LOGI(TAG, "[PECS] session established");

    (void)popopx_subscribe(&g_b, "lamp");
    (void)popopx_publish(&g_a, "lamp", "on", 2);
    for (int i = 0; i < 50; i++) {
        (void)popopx_poll(&g_b, &ev);
        if (ev.type == POPOPX_EVENT_MESSAGE) {
            ESP_LOGI(TAG, "[PECS] message on %s: %.*s", ev.topic,
                     (int)ev.payload_len, (const char *)ev.payload);
            break;
        }
        (void)popopx_poll(&g_a, &ev);
    }
    popopx_deinit(&g_a);
    popopx_deinit(&g_b);
}
`,
    },
  ],
  b: [
    {
      name: "node.c",
      lang: "c",
      code: `/*
 * PECS v${PECS_VERSION} - Path B: the seven high-level calls from include/popopx/popopx.h
 *
 *   popopx_init -> popopx_pair -> popopx_connect -> popopx_subscribe
 *   -> popopx_publish -> popopx_poll -> popopx_deinit
 *
 * Build with the SDK core plus one PAL, e.g.:
 *   cc -std=c11 -I include node.c core/*.c pal/posix/pal_posix.c
 *
 * SPDX-License-Identifier: MIT
 */
#include <stdio.h>
#include <string.h>

#include "popopx/pecs_pal.h"
#include "popopx/popopx.h"

/* Replace with the 32-byte Ed25519 key shown by POPOPX Chat. */
static const uint8_t owner_pub[32] = { 0x00 };

static popopx g_node;
static popopx_identity g_identity;
static popopx_memstore g_mem;
static popopx_storage g_store;
static popopx_transport g_tx;

/* Your BLE GATT / UART / CAN / socket adapter: write one whole frame. */
static int link_write(const uint8_t *frame, size_t len)
{
    (void)frame;
    return (int)len; /* replace with the real adapter call */
}

static int link_send(void *ctx, uint8_t link, const uint8_t *frame, size_t len)
{
    (void)ctx;
    if (link > 0 || len == 0 || len > PECS_MAX_FRAME_SIZE)
        return -1;
    return link_write(frame, len) == (int)len ? 0 : -1;
}

/* QR renderer: print the URI for the phone to scan. */
static int qr_publish(void *ctx, const char *uri)
{
    (void)ctx;
    printf("[PECS] scan: %s\\n", uri);
    return 0;
}

/* Scanner / BLE reader: return one popopx://cred?v=1&c=... line. */
static int qr_receive(void *ctx, char *uri, size_t cap, uint32_t timeout_ms)
{
    (void)ctx;
    (void)timeout_ms; /* a real scanner honours the deadline */
    fflush(stdout);
    if (!fgets(uri, (int)cap, stdin))
        return POPOPX_ERR_WAIT;
    uri[strcspn(uri, "\\r\\n")] = '\\0';
    return POPOPX_OK;
}

int main(void)
{
    popopx_config cfg = {0};
    popopx_pair_bearer bearer = { .publish = qr_publish,
                                  .receive = qr_receive };
    popopx_event ev;
    int rc;

    popopx_pal_set(popopx_pal_posix());
    if (popopx_identity_generate(&g_identity) != POPOPX_OK)
        return 1;
    popopx_memstore_init(&g_mem, &g_store);
    g_tx.send = link_send;

    cfg.identity = &g_identity;
    cfg.transport = &g_tx;
    cfg.storage = &g_store;
    cfg.trust_anchor = owner_pub;
    cfg.policy_caps = PECS_CAP_MESSAGE;
    cfg.link = 0;

    /* 1. Create the node. No threads; you call poll. */
    rc = popopx_init(&g_node, &cfg);
    if (rc != POPOPX_OK)
        return 1;

    /* 2. First boot: show popopx://pair, learn popopx://cred. Blocking. */
    rc = popopx_pair(&g_node, &bearer, 120000);
    if (rc != POPOPX_OK)
        return 1;

    /* 3. Noise XX + identity bind + credential exchange with the owner. */
    rc = popopx_connect(&g_node, owner_pub, NULL, 0);
    if (rc != POPOPX_OK)
        return 1;

    /* 4. Register a topic filter (1..32 bytes). */
    rc = popopx_subscribe(&g_node, "lamp");
    if (rc != POPOPX_OK)
        return 1;

    /* 5. Publish; the topic header travels inside the ciphertext. */
    rc = popopx_publish(&g_node, "lamp", "on", 2);
    if (rc != POPOPX_OK)
        return 1;

    /* 6. Drive handshakes, deadlines and events from one loop. */
    for (;;) {
        rc = popopx_poll(&g_node, &ev);
        if (rc != POPOPX_OK)
            break;
        if (ev.type == POPOPX_EVENT_PEER_UP)
            printf("[PECS] peer up: %016llx\\n",
                   (unsigned long long)ev.peer);
        else if (ev.type == POPOPX_EVENT_MESSAGE)
            printf("[PECS] message on %s: %.*s\\n", ev.topic,
                   (int)ev.payload_len, (const char *)ev.payload);
        else if (ev.type == POPOPX_EVENT_PEER_DOWN)
            break;
    }

    /* 7. Wipe the context on the way out. */
    popopx_deinit(&g_node);
    return rc == POPOPX_OK ? 0 : 1;
}
`,
    },
  ],
  c: [
    {
      name: "ports/newtarget/pal_newtarget.c",
      lang: "c",
      code: `/*
 * PECS v${PECS_VERSION} - Path C: PAL skeleton for a new platform.
 * Fill the seven hooks below, then run the conformance self-test.
 *
 * SPDX-License-Identifier: MIT
 */
#include <stddef.h>
#include <stdint.h>

#include "popopx/pecs_pal.h"

/* 1. Entropy: fill the whole buffer or fail hard. */
static int pal_random(void *ctx, uint8_t *buf, size_t len)
{
    (void)ctx;
    return board_rng_fill(buf, len); /* 0 on success */
}

/* 2. Monotonic milliseconds (SysTick, timer peripheral, ...). */
static uint64_t pal_time_ms(void *ctx)
{
    (void)ctx;
    return board_millis();
}

/* 3. Optional: protect shared sessions. NULL means no-op. */
static void pal_lock(void *ctx)
{
    board_irq_save(ctx);
}

static void pal_unlock(void *ctx)
{
    board_irq_restore(ctx);
}

/* 4. Optional: route SDK logs to your console. msg is not NUL-terminated. */
static void pal_log(void *ctx, int level, const char *msg, size_t len)
{
    (void)ctx;
    board_log(level, msg, len);
}

/* 5. Install exactly one PAL before the first crypto call. */
static const popopx_pal g_pal = {
    .time_ms = pal_time_ms,
    .random = pal_random,
    .lock = pal_lock,
    .unlock = pal_unlock,
    .log = pal_log,
};

void board_pecs_bringup(void)
{
    popopx_pal_set(&g_pal);
}

/* 6. Whole-frame transport (application file):
 *    int send(void *ctx, uint8_t link, const uint8_t *frame, size_t len)
 *    -> UART / BLE / CAN write, one frame per call.
 * 7. Ingress: popopx_transport_receive(h, link, frame, len) after you have
 *    reassembled one complete frame; then run popopx_poll() from your loop. */
`,
    },
    {
      name: "layout.txt",
      lang: "text",
      code: `your-board/
├── CMakeLists.txt              # add the SDK core + your PAL file
├── include/                    # popopx/*.h headers from the SDK
├── core/                       # SDK core sources, unmodified
├── ports/
│   └── your-board/
│       ├── pal_yourboard.c     # entropy, time_ms, lock, log
│       ├── transport_uart.c    # one send() for whole frames
│       └── storage_flash.c     # read/write/erase for pair + CRL keys
├── main.c                      # popopx_init ... popopx_poll loop
└── selftest/
    └── conformance.c           # header/offer/credential/CRL sizes
`,
    },
  ],
};

export const chipPresets: Record<ConfigPresetId, ConfigState> = {
  esp32s3: { frameSize: 1024, rxQueue: 8192, routes: 16, links: 4, ttl: 16, handshake: 256 },
  stm32h5: { frameSize: 1024, rxQueue: 8192, routes: 8, links: 2, ttl: 16, handshake: 256 },
  nrf52840: { frameSize: 512, rxQueue: 4096, routes: 8, links: 2, ttl: 8, handshake: 256 },
  rp2040: { frameSize: 1024, rxQueue: 8192, routes: 8, links: 2, ttl: 8, handshake: 256 },
};

export interface ConfigState {
  frameSize: number;
  rxQueue: number;
  routes: number;
  links: number;
  ttl: number;
  handshake: number;
}

export const defaultConfig: ConfigState = {
  frameSize: P.frame_max_bytes,
  rxQueue: P.rx_queue_bytes,
  routes: P.max_routes,
  links: P.max_links,
  ttl: P.max_ttl,
  handshake: 256,
};

/* Cortex-M4 (-Os, 32-bit) measurements. Router 8,504 B includes the default
 * 8 KiB ring, 16 routes and 4 links, so 24 B remains outside those tables.
 * Session 520 B, credential struct 200 B, CRL struct 760 B, identity 64 B. */
const FIXED = {
  routerBase: 24,
  routeBytes: 16,
  linkBytes: 8,
  session: 520,
  credential: 200,
  crl: P.crl_struct_bytes,
  identity: 64,
  peerSlot: 968,
  pairing: 344,
  subscription: 34,
  ownCredential: P.credential_max_bytes,
  apiScalars: 152,
};

export function estimateBudget(cfg: ConfigState) {
  const maxPayload = cfg.frameSize - P.frame_header_bytes;
  const maxEncrypted = Math.max(0, maxPayload - P.session_seq_len - P.aead_tag_len);
  const scratch = cfg.frameSize * 2;
  const router = FIXED.routerBase + cfg.routes * FIXED.routeBytes + cfg.links * FIXED.linkBytes;
  const ram =
    router +
    cfg.rxQueue +
    FIXED.session +
    FIXED.credential +
    FIXED.crl +
    FIXED.identity +
    scratch;
  const highLevel =
    router +
    cfg.rxQueue +
    FIXED.identity +
    FIXED.crl +
    cfg.frameSize * 4 +
    FIXED.peerSlot * 4 +
    FIXED.pairing +
    FIXED.subscription * 8 +
    FIXED.ownCredential +
    FIXED.apiScalars;
  return {
    maxPayload,
    maxEncrypted,
    ram,
    highLevel,
    scratch,
    router,
    session: FIXED.session,
    credential: FIXED.credential,
    crl: FIXED.crl,
    identity: FIXED.identity,
  };
}

export function buildConfigHeader(cfg: ConfigState): string {
  return `/* Generated by the PECS configurator — PECS v${PECS_VERSION} */
#define PECS_MAX_FRAME_SIZE ${cfg.frameSize}
#define PECS_RX_QUEUE_BYTES ${cfg.rxQueue}
#define PECS_MAX_ROUTES ${cfg.routes}
#define PECS_MAX_LINKS ${cfg.links}
#define PECS_MAX_TTL ${cfg.ttl}
#define PECS_NOISE_MAX_HS_PAYLOAD ${cfg.handshake}
#define PECS_MAX_PEERS ${P.max_peers}
#define PECS_TOPIC_MAX ${P.topic_max_len}
#define PECS_CRL_MAX_ENTRIES ${P.crl_max_entries}

/* Derived by the header, do not override: */
/* PECS_MAX_PAYLOAD           ${cfg.frameSize - P.frame_header_bytes} */
/* PECS_MAX_ENCRYPTED_PAYLOAD ${cfg.frameSize - P.frame_header_bytes - P.session_seq_len - P.aead_tag_len} */
`;
}
