$__ = $ || jQuery;
var cmg_gh_scrolled = false;

$__(function() {
    if ($__(".cmg-gh").length > 0) {
        cmgGhInit();
    } else {
         onElementInserted('body', '.cmg-gh', function() {
            cmgGhInit();
        });

        onElementInserted('body', '#grnhse_app', function () {
           if (typeof Grnhse == "object") {
               Grnhse.Iframe.autoLoad();
           }
        });
    }
});


function cmgGhInit() {
    cmg_gh_scrolled = false;

    $__(".cmg-gh select").select2();

    var maxHeight = $__(".cmg-gh-departments ul").outerHeight();
    if (maxHeight > 500 && $__(".cmg-gh-departments:visible").length > 0) {
        $__(".cmg-gh-jobs ul").css("max-height", maxHeight + "px");
    }

    $__(".cmg-gh-departments a").click(function (e) {
        e.preventDefault();
        $__(".cmg-gh-departments a").removeClass("cmg-gh-active");
        $__(this).addClass("cmg-gh-active");
        $__(".cmg-gh-filter-department select").val($__(this).attr("data-department"));

        cmgGhFilterJobs();

        if ($__(window).scrollTop() > $__(".cmg-gh-jobs").offset().top) {
            $__([document.documentElement, document.body]).animate({
                scrollTop: $__(".cmg-gh-jobs").offset().top
            }, 500);
        }
    });

    $__(".cmg-gh-filter-department select").change(function () {
        $__(".cmg-gh-departments a[data-department='" + $__(this).val() + "']").click();
    });

    $__(".cmg-gh-filter-location select, .cmg-gh-filter-country select, .cmg-gh-filter-brand select").change(function () {
        cmgGhFilterJobs();
    });

    cmgGhSetLast();

    if (location.hash && location.hash == "#cmg-gh") {
        $__(window).on('load', function() {
            if (!cmg_gh_scrolled) {
                cmg_gh_scrolled = true;
                setTimeout(function () {
                    var offset = 20 + cmgGhGetOffset();

                    $__([document.documentElement, document.body]).animate({
                        scrollTop: $__(".cmg-gh").offset().top - offset
                    }, 500);
                }, 500);
            }
        }).attr("src", $__("img").last().attr("src"));
    }
}

function cmgGhSetLast() {
    $__(".cmg-gh-job").removeClass("cmg-gh-job-last");
    $__(".cmg-gh-job:visible:last").addClass("cmg-gh-job-last");
}

function cmgGhGetOffset() {
    var offset = 0;

    $__('*:visible').filter(function () {
        return $__(this).css('position') == 'fixed' && $__(this).css('top') == '0px' && $__(this).height() != $__(window).height();
    }).each(function () {
        offset += $__(this).height();
    });

    return offset;
}

function cmgGhFilterJobs() {
    var location = $__(".cmg-gh-filter-location select").val();
    var department = $__(".cmg-gh-filter-department select").val();
    var country = $__(".cmg-gh-filter-country select").length == 0 ? "" : $__(".cmg-gh-filter-country select").val();
    var brand = $__(".cmg-gh-filter-brand select").length == 0 ? "" : $__(".cmg-gh-filter-brand select").val();

    $__(".cmg-gh-job").hide();
    $__(".cmg-gh-no-jobs").hide();

    if (location != "" || country != "" || brand != "") {
        $__(".cmg-gh-job").filter(function() {
            return (location == "" || $__(this).attr("data-location") == location) && (country == "" || $__(this).attr("data-country") == country) && (brand == "" || $__(this).attr("data-brand") == brand);
        }).show();
    } else {
        $__(".cmg-gh-job").show();
    }

    cmgGhCountDepartments();

    var sel = $__(".cmg-gh-filter-department select")[0];
    var selectedDepartment = sel.options[sel.selectedIndex].text;
    $__(".cmg-gh-filter-department select").next(".select2").find(".select2-selection__rendered").text(selectedDepartment);
    
    if (department != "") {
        $__(".cmg-gh-job").filter(function() {
            return $__(this).attr("data-department") != department;
        }).hide();
    }

    if ($__(".cmg-gh-job:visible").length == 0) {
        $__(".cmg-gh-no-jobs").show();
    }

    cmgGhSetOptionsStatus();
    cmgGhSetLast();
}

function cmgGhCountDepartments() {
    $__(".cmg-gh-departments a").each(function() {
        var department = $__(this).attr("data-department");
        var count = $__(".cmg-gh-job:visible").filter(function() {
            return department == "" || $__(this).attr("data-department") == department;
        }).length;
        $__(this).find("span").text("(" + count + ")");
        if (department == "") {
            var first_option = $__(".cmg-gh-filter-department select option").eq(0).text().split("(")[0] + "(" + count + ")";
            $__(".cmg-gh-filter-department select option").eq(0).text(first_option);
        } else {
            $__(".cmg-gh-filter-department select option").filter(function() {
                return $__(this).attr("value") == department;
            }).text(department + " (" + count + ")");
        }
    });
}

function cmgGhSetOptionsStatus() {
    cmgGhSetOptionStatus(".cmg-gh-filter-location select", "data-location");
    cmgGhSetOptionStatus(".cmg-gh-filter-department select", "data-department");
    cmgGhSetOptionStatus(".cmg-gh-filter-country select", "data-country");
    cmgGhSetOptionStatus(".cmg-gh-filter-brand select", "data-brand");

    $__(".cmg-gh select").select2();
}

function cmgGhSetOptionStatus(selectEl, dataAttr) {
    var selectElement = $__(selectEl);
    if (selectElement.length != 0) {
        var elVal = selectElement.val();

        selectElement.find("option").each(function() {
            if (elVal == "" && $__(this).attr("value") != "") {
                $__(this).prop("disabled", $__(".cmg-gh-job[" + dataAttr + "='" + $__(this).attr("value") + "']:visible").length == 0);
            } else {
                $__(this).prop("disabled", false);
            }
        });
    }
}

function onElementInserted(containerSelector, elementSelector, callback) {
    var onMutationsObserved = function (mutations) {
        mutations.forEach(function (mutation) {
            if (mutation.addedNodes.length) {
                var elements = $__(mutation.addedNodes).find(elementSelector);
                for (var i = 0, len = elements.length; i < len; i++) {
                    callback(elements[i]);
                }
            }
        });
    };

    var target = $__(containerSelector)[0];
    var config = { childList: true, subtree: true };
    var MutationObserver = window.MutationObserver || window.WebKitMutationObserver;
    var observer = new MutationObserver(onMutationsObserved);
    observer.observe(target, config);
}